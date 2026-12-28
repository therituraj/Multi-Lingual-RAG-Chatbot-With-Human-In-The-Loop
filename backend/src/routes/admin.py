"""Admin API: knowledge sources, the human inbox and the overview."""
import uuid
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Annotated, List, Literal, Optional
from urllib.parse import urlparse

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from fastapi.responses import FileResponse
from pydantic import AfterValidator, BaseModel, Field, StringConstraints
from sqlalchemy import func
from sqlalchemy.orm import Session

from config import get_settings
from models import ChatbotWidget, ChatLog, KnowledgeBase, QuestionStat, Workspace
from services.chatbot import inbox
from tasks import enqueue, index_faq, index_source
from utils.auth import get_current_user
from utils.get_db import get_db
from utils.questions import LANGUAGE_NAMES
from utils.workspace_access import mark_knowledge_changed, owned_workspace

router = APIRouter()


def _to_naive_utc(value: Optional[datetime]) -> Optional[datetime]:
    """The database stores UTC without an offset."""
    if value is not None and value.tzinfo:
        return value.astimezone(timezone.utc).replace(tzinfo=None)
    return value


def _check_link(value: str) -> str:
    parsed = urlparse(value)
    if parsed.scheme not in ("http", "https") or not parsed.hostname:
        raise ValueError("Enter a full link starting with http:// or https://")
    return value


UtcDatetime = Annotated[datetime, AfterValidator(_to_naive_utc)]
Text = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)]
Title = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=255)]
Link = Annotated[
    str, StringConstraints(strip_whitespace=True, max_length=2000), AfterValidator(_check_link)
]


class SourceOptions(BaseModel):
    is_notice: bool = False
    published_at: Optional[UtcDatetime] = None
    expires_at: Optional[UtcDatetime] = None


class LinkSource(SourceOptions):
    url: Link


class TextSource(SourceOptions):
    title: Title
    content: Annotated[Text, StringConstraints(max_length=200_000)]


class SourceUpdate(BaseModel):
    title: Optional[Title] = None
    is_notice: Optional[bool] = None
    published_at: Optional[UtcDatetime] = None
    expires_at: Optional[UtcDatetime] = None


class SourceOut(BaseModel):
    id: str
    title: str = Field(validation_alias="file_name")
    source_type: str
    url: Optional[str] = Field(validation_alias="file_url")
    file_size: int
    status: str
    error: Optional[str]
    chunk_count: int
    is_notice: bool
    published_at: datetime
    expires_at: Optional[datetime]
    created_at: datetime

    class Config:
        from_attributes = True


class InboxReply(BaseModel):
    answer: Text
    add_to_knowledge: bool = True
    category: Title = "General"


def _get_source(
    source_id: str,
    workspace: Workspace = Depends(owned_workspace),
    db: Session = Depends(get_db),
) -> KnowledgeBase:
    source = (
        db.query(KnowledgeBase)
        .filter(KnowledgeBase.id == source_id, KnowledgeBase.workspace_id == workspace.id)
        .first()
    )
    if not source:
        raise HTTPException(status_code=404, detail="Source not found")
    return source


def _save_and_queue(
    db: Session, workspace: Workspace, options: SourceOptions, **fields
) -> KnowledgeBase:
    source = KnowledgeBase(
        workspace_id=workspace.id,
        tags=[],
        is_notice=options.is_notice,
        published_at=options.published_at or datetime.utcnow(),
        expires_at=options.expires_at,
        **fields,
    )
    db.add(source)
    db.commit()
    enqueue(index_source, source.id)
    db.refresh(source)
    return source


# ---------- Knowledge sources ----------

@router.get("/workspaces/{workspace_id}/sources", response_model=List[SourceOut])
def list_sources(workspace: Workspace = Depends(owned_workspace), db: Session = Depends(get_db)):
    return (
        db.query(KnowledgeBase)
        .filter(KnowledgeBase.workspace_id == workspace.id)
        .order_by(KnowledgeBase.created_at.desc())
        .all()
    )


@router.post("/workspaces/{workspace_id}/sources/pdf", response_model=SourceOut, status_code=202)
def add_pdf(
    file: UploadFile = File(...),
    is_notice: bool = Form(False),
    published_at: Optional[datetime] = Form(None),
    expires_at: Optional[datetime] = Form(None),
    workspace: Workspace = Depends(owned_workspace),
    db: Session = Depends(get_db),
):
    limit_mb = get_settings().MAX_UPLOAD_SIZE_MB
    data = file.file.read(limit_mb * 1024 * 1024 + 1)
    if len(data) > limit_mb * 1024 * 1024:
        raise HTTPException(status_code=413, detail=f"PDF files can be up to {limit_mb} MB")
    if not data.startswith(b"%PDF-"):
        raise HTTPException(status_code=400, detail="This is not a PDF file")

    relative_path = f"{workspace.id}/{uuid.uuid4()}.pdf"
    path = Path(get_settings().BASE_DOCS_DIR) / relative_path
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)

    options = SourceOptions(is_notice=is_notice, published_at=published_at, expires_at=expires_at)
    return _save_and_queue(
        db,
        workspace,
        options,
        source_type="pdf",
        file_name=(file.filename or "document.pdf")[:255],
        file_size=len(data),
        file_type="application/pdf",
        file_path=relative_path,
    )


@router.post("/workspaces/{workspace_id}/sources/url", response_model=SourceOut, status_code=202)
def add_link(
    data: LinkSource,
    workspace: Workspace = Depends(owned_workspace),
    db: Session = Depends(get_db),
):
    return _save_and_queue(
        db,
        workspace,
        data,
        source_type="url",
        file_name=data.url[:255],
        file_size=0,
        file_type="text/html",
        file_url=data.url,
    )


@router.post("/workspaces/{workspace_id}/sources/text", response_model=SourceOut, status_code=202)
def add_text(
    data: TextSource,
    workspace: Workspace = Depends(owned_workspace),
    db: Session = Depends(get_db),
):
    return _save_and_queue(
        db,
        workspace,
        data,
        source_type="text",
        file_name=data.title,
        file_size=len(data.content.encode()),
        file_type="text/plain",
        content=data.content,
    )


@router.patch("/workspaces/{workspace_id}/sources/{source_id}", response_model=SourceOut)
def update_source(
    data: SourceUpdate,
    source: KnowledgeBase = Depends(_get_source),
    db: Session = Depends(get_db),
):
    changes = data.model_dump(exclude_unset=True)
    # Only the expiry date may be cleared.
    if any(value is None for field, value in changes.items() if field != "expires_at"):
        raise HTTPException(status_code=422, detail="Only the expiry date can be empty")
    if "title" in changes:
        changes["file_name"] = changes.pop("title")
    for field, value in changes.items():
        setattr(source, field, value)
    mark_knowledge_changed(db, source.workspace_id)
    db.commit()
    db.refresh(source)
    return source


@router.post(
    "/workspaces/{workspace_id}/sources/{source_id}/reindex",
    response_model=SourceOut,
    status_code=202,
)
def reindex_source(source: KnowledgeBase = Depends(_get_source), db: Session = Depends(get_db)):
    """Read the source again, e.g. after a web page changed or indexing failed."""
    source.status = "pending"
    source.error = None
    db.commit()
    enqueue(index_source, source.id)
    db.refresh(source)
    return source


@router.get("/workspaces/{workspace_id}/sources/{source_id}/file")
def download_source(source: KnowledgeBase = Depends(_get_source)):
    path = Path(get_settings().BASE_DOCS_DIR) / (source.file_path or "")
    if not source.file_path or not path.is_file():
        raise HTTPException(status_code=404, detail="File not found")
    return FileResponse(path, media_type="application/pdf", filename=source.file_name)


@router.delete("/workspaces/{workspace_id}/sources/{source_id}")
def delete_source(source: KnowledgeBase = Depends(_get_source), db: Session = Depends(get_db)):
    file_path = source.file_path
    mark_knowledge_changed(db, source.workspace_id)
    db.delete(source)  # its passages go with it (ON DELETE CASCADE)
    db.commit()
    if file_path:
        (Path(get_settings().BASE_DOCS_DIR) / file_path).unlink(missing_ok=True)
    return {"message": "Source deleted"}


# ---------- Human inbox ----------

@router.get("/workspaces/{workspace_id}/inbox")
def get_inbox(
    status: Literal["pending", "answered"] = "pending",
    workspace: Workspace = Depends(owned_workspace),
    db: Session = Depends(get_db),
):
    return inbox.list_questions(db, workspace.id, resolved=status == "answered")


@router.post("/workspaces/{workspace_id}/inbox/{log_id}/reply")
def reply_to_question(
    log_id: str,
    data: InboxReply,
    workspace: Workspace = Depends(owned_workspace),
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    log = (
        db.query(ChatLog)
        .filter(
            ChatLog.id == log_id,
            ChatLog.workspace_id == workspace.id,
            ChatLog.escalated_to_human.is_(True),
        )
        .first()
    )
    if not log:
        raise HTTPException(status_code=404, detail="Question not found")
    if log.resolved_by_human:
        raise HTTPException(status_code=409, detail="This question was already answered")

    answered, faq_id = inbox.reply(
        db, log, current_user.id, data.answer, data.add_to_knowledge, data.category
    )
    if faq_id:
        enqueue(index_faq, faq_id)
    return {"answered": answered, "faq_id": faq_id}


# ---------- Overview ----------

@router.get("/workspaces/{workspace_id}/questions")
def repeated_questions(
    limit: int = 100,
    workspace: Workspace = Depends(owned_workspace),
    db: Session = Depends(get_db),
):
    """Most asked questions, and whether the bot can answer them."""
    escalated = func.count().filter(ChatLog.escalated_to_human.is_(True))
    outcomes = (
        db.query(
            ChatLog.question_key,
            func.count().filter(ChatLog.served_from_cache.is_(True)).label("from_cache"),
            escalated.label("escalated"),
        )
        .filter(ChatLog.workspace_id == workspace.id, ChatLog.question_key.isnot(None))
        .group_by(ChatLog.question_key)
        .subquery()
    )
    rows = (
        db.query(QuestionStat, outcomes.c.from_cache, outcomes.c.escalated)
        .outerjoin(outcomes, outcomes.c.question_key == QuestionStat.question_key)
        .filter(QuestionStat.workspace_id == workspace.id)
        .order_by(QuestionStat.ask_count.desc(), QuestionStat.last_asked_at.desc())
        .limit(min(max(limit, 1), 500))
    )
    return [
        {
            "question": stat.question,
            "language": LANGUAGE_NAMES.get(stat.language, stat.language),
            "times_asked": stat.ask_count,
            "served_from_cache": from_cache or 0,
            "sent_to_human": sent_to_human or 0,
            "last_asked_at": stat.last_asked_at,
        }
        for stat, from_cache, sent_to_human in rows
    ]


@router.get("/workspaces/{workspace_id}/overview")
def overview(workspace: Workspace = Depends(owned_workspace), db: Session = Depends(get_db)):
    logs = db.query(ChatLog).filter(ChatLog.workspace_id == workspace.id)
    total, escalated, cached, average_ms, people = logs.with_entities(
        func.count(),
        func.count().filter(ChatLog.escalated_to_human.is_(True)),
        func.count().filter(ChatLog.served_from_cache.is_(True)),
        func.avg(ChatLog.response_time_ms),
        func.count(func.distinct(ChatLog.session_id)),
    ).one()

    languages = (
        logs.with_entities(ChatLog.language, func.count())
        .filter(ChatLog.language.isnot(None))
        .group_by(ChatLog.language)
        .order_by(func.count().desc())
        .all()
    )
    with_language = sum(count for _, count in languages)

    today = datetime.utcnow().date()
    day = func.date(ChatLog.created_at)
    by_day = dict(
        logs.with_entities(day, func.avg(ChatLog.response_time_ms))
        .filter(ChatLog.created_at >= today - timedelta(days=6))
        .group_by(day)
        .all()
    )
    week = [today - timedelta(days=offset) for offset in range(6, -1, -1)]

    sources = (
        db.query(KnowledgeBase)
        .filter(KnowledgeBase.workspace_id == workspace.id)
        .order_by(KnowledgeBase.created_at.desc())
        .limit(5)
        .all()
    )
    widgets = db.query(ChatbotWidget).filter(ChatbotWidget.workspace_id == workspace.id).all()
    waiting = inbox.list_questions(db, workspace.id, resolved=False)

    return {
        "total_messages": total,
        "conversations": people,
        "answered_by_bot_percent": round((total - escalated) / total * 100) if total else None,
        "from_cache_percent": round(cached / total * 100) if total else None,
        "average_response_ms": round(average_ms) if average_ms is not None else None,
        "response_time_by_day": [
            {"date": date, "average_ms": round(by_day[date]) if by_day.get(date) else None}
            for date in week
        ],
        "languages": [
            {
                "name": LANGUAGE_NAMES.get(code, code),
                "percent": round(count / with_language * 100),
            }
            for code, count in languages
        ],
        "waiting_count": len(waiting),
        "waiting": waiting[:5],
        "top_questions": repeated_questions(5, workspace, db),
        "recent_sources": [SourceOut.model_validate(source) for source in sources],
        "widgets": [
            {
                "id": widget.id,
                "name": widget.widget_name,
                "is_active": widget.is_active,
                "messages": int(widget.total_messages or 0),
            }
            for widget in widgets
        ],
    }
