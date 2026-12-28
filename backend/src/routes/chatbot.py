import logging
import time
from typing import Optional

from fastapi import APIRouter, Depends, Header, HTTPException, status
from sqlalchemy.orm import Session

from models import ChatLog, Workspace
from models.chatbot_schemas import (
    ChatRequest,
    ChatResponse,
    FaqMatch,
    HumanFallbackRequest,
    HumanFallbackResponse,
)
from services.chatbot import inbox
from services.chatbot.ChatLoggingService import ChatLoggingService
from services.chatbot.graph import answer_message
from services.chatbot.widget_service import WidgetService
from utils.auth import get_current_user, get_optional_current_user
from utils.get_db import get_db
from utils.workspace_access import get_owned_workspace, owned_workspace

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

router = APIRouter()

logging_service = ChatLoggingService()


# A plain function, so FastAPI runs it in a thread and slow AI calls don't
# block every other request.
@router.post("/chat", response_model=ChatResponse)
def chat_with_bot(
    request: ChatRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_optional_current_user),
    api_key: Optional[str] = Header(None, alias="X-API-Key"),
):
    """
    Answer a question for a widget (X-API-Key) or a signed-in user (JWT).

    This checks access and logs the result; services/chatbot/graph.py decides
    the reply.
    """
    started = time.time()

    widget_id = None
    if api_key:
        try:
            widget = WidgetService.get_widget_by_api_key(db, api_key)
        except HTTPException:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid API key")
        widget_id = widget.id
        # Take the workspace from the key, not from the request body: otherwise
        # one site's key could read another workspace's knowledge.
        workspace = db.get(Workspace, widget.workspace_id)
    elif current_user:
        workspace = get_owned_workspace(db, request.workspace_id, current_user)
    else:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Authentication required")

    result = answer_message(db, workspace.id, workspace.kb_version, request.message)
    passages = result.get("passages", [])
    flags = result.get("guardrail_flags")
    reason = result.get("escalation_reason")

    log = logging_service.create_log(
        db=db,
        session_id=request.session_id,
        workspace_id=workspace.id,
        user_message=request.message,
        bot_response=result["reply"],
        retrieved_faqs=[
            {"type": p.kind, "id": p.id, "similarity": p.similarity, "score": p.score}
            for p in passages
        ],
        similarity_score=result.get("similarity"),
        passed_guardrails=not flags,
        guardrail_flags=flags,
        escalated_to_human=bool(reason),
        escalation_reason=reason,
        response_time_ms=(time.time() - started) * 1000,
        model_used=result.get("model"),
        error_message=result.get("error"),
        question_key=result.get("question_key"),
        language=result["language"],
        served_from_cache=result.get("from_cache", False),
    )
    response = ChatResponse(
        response=result["reply"],
        session_id=request.session_id,
        escalated_to_human=log.escalated_to_human,
        escalation_reason=reason,
        matched_faqs=None if reason else [
            FaqMatch(
                faq_id=p.id,
                question=p.title,
                answer=p.text,
                category=p.category,
                similarity_score=p.similarity,
            )
            for p in passages
            if p.kind == "faq"
        ],
        confidence_score=log.similarity_score,
        log_id=log.id,
    )
    if widget_id:
        WidgetService.increment_message_count(db, widget_id)
    return response


@router.get("/replies/{log_id}")
def get_human_reply(
    log_id: str,
    db: Session = Depends(get_db),
    api_key: str = Header(..., alias="X-API-Key"),
):
    """Polled by the widget after a question was passed to a human."""
    widget = WidgetService.get_widget_by_api_key(db, api_key)
    log = (
        db.query(ChatLog)
        .filter(ChatLog.id == log_id, ChatLog.workspace_id == widget.workspace_id)
        .first()
    )
    if not log:
        raise HTTPException(status_code=404, detail="Message not found")
    return {"answered": bool(log.resolved_by_human), "reply": log.human_response}


@router.post("/human-fallback", response_model=HumanFallbackResponse)
def handle_human_fallback(
    request: HumanFallbackRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Answer an escalated question without adding the answer to the FAQs."""
    log = db.get(ChatLog, str(request.log_id))
    if not log:
        raise HTTPException(status_code=404, detail="Chat log not found")
    get_owned_workspace(db, log.workspace_id, current_user)
    inbox.reply(db, log, current_user.id, request.human_response, add_to_knowledge=False)
    return HumanFallbackResponse(
        log_id=log.id, resolved=True, message="Human response recorded successfully"
    )


@router.get("/logs")
def get_chat_logs(
    workspace_id: str,
    skip: int = 0,
    limit: int = 50,
    db: Session = Depends(get_db),
    _workspace: Workspace = Depends(owned_workspace)
):
    """Get all chat logs for a workspace."""
    logger.info(f"Fetching chat logs for workspace {workspace_id}")
    
    try:
        logs = logging_service.get_all_logs(
            db=db,
            workspace_id=workspace_id,
            limit=limit,
            skip=skip
        )
        
        return {
            "workspace_id": workspace_id,
            "count": len(logs),
            "logs": [
                {
                    "log_id": log.id,
                    "session_id": log.session_id,
                    "user_message": log.user_message,
                    "bot_response": log.bot_response,
                    "similarity_score": log.similarity_score,
                    "passed_guardrails": log.passed_guardrails,
                    "escalated_to_human": log.escalated_to_human,
                    "served_from_cache": log.served_from_cache,
                    "created_at": log.created_at.isoformat(),
                    "response_time_ms": log.response_time_ms
                }
                for log in logs
            ]
        }
        
    except Exception as e:
        logger.error(f"Error fetching chat logs: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )


@router.get("/escalated-chats")
def get_escalated_chats(
    workspace_id: str,
    resolved: bool = None,
    db: Session = Depends(get_db),
    _workspace: Workspace = Depends(owned_workspace)
):
    """Get all escalated chats for a workspace, optionally filtered by resolution status."""
    logger.info(f"Fetching escalated chats for workspace {workspace_id}")
    
    try:
        logs = logging_service.get_escalated_logs(
            db=db,
            workspace_id=workspace_id,
            resolved=resolved
        )
        
        return {
            "workspace_id": workspace_id,
            "count": len(logs),
            "escalated_chats": [
                {
                    "log_id": log.id,
                    "session_id": log.session_id,
                    "user_message": log.user_message,
                    "bot_response": log.bot_response,
                    "escalation_reason": log.escalation_reason,
                    "resolved": log.resolved_by_human,
                    "human_response": log.human_response,
                    "created_at": log.created_at.isoformat()
                }
                for log in logs
            ]
        }
        
    except Exception as e:
        logger.error(f"Error fetching escalated chats: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )


@router.get("/analytics")
def get_chat_analytics(
    workspace_id: str,
    db: Session = Depends(get_db),
    _workspace: Workspace = Depends(owned_workspace)
):
    """Get chat analytics for a workspace."""
    logger.info(f"Fetching analytics for workspace {workspace_id}")
    
    try:
        analytics = logging_service.get_analytics(db=db, workspace_id=workspace_id)
        return analytics
        
    except Exception as e:
        logger.error(f"Error fetching analytics: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )
