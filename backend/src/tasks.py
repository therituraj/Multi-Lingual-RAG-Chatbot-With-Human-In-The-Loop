"""Background jobs that build the search index."""
import logging
from pathlib import Path

import requests
from celery.exceptions import SoftTimeLimitExceeded
from kombu.exceptions import OperationalError

from config import get_settings
from models import Faq, KnowledgeBase, KnowledgeChunk
from services import ai
from services.knowledge_base import extract
from utils.get_db import SessionLocal
from utils.workspace_access import mark_knowledge_changed
from worker import celery_app

logger = logging.getLogger(__name__)

MAX_RETRIES = 3


def enqueue(task, item_id: str) -> None:
    """Queue a job. If the broker is down the row stays unindexed, and
    index_pending picks it up the next time a worker starts."""
    try:
        task.apply_async(args=[item_id], retry=False)
    except OperationalError as error:
        logger.error("Could not queue %s(%s): %s", task.name, item_id, error)


def _read_source(source: KnowledgeBase) -> tuple[str, str]:
    """Return (title found in the source, text)."""
    if source.source_type == "text":
        return "", source.content or ""
    if source.file_path:
        path = Path(get_settings().BASE_DOCS_DIR) / source.file_path
        if not path.is_file():
            raise extract.ExtractionError("The uploaded file is missing from storage.")
        return "", extract.pdf_to_text(path.read_bytes())
    return extract.link_to_text(source.file_url)


def _fail(source_id: str, message: str) -> None:
    with SessionLocal() as db:
        db.query(KnowledgeBase).filter(KnowledgeBase.id == source_id).update(
            {"status": "failed", "error": message[:1000]}
        )
        db.commit()


@celery_app.task(bind=True, name="tasks.index_source", max_retries=MAX_RETRIES)
def index_source(self, source_id: str) -> None:
    with SessionLocal() as db:
        source = db.get(KnowledgeBase, source_id)
        if source is None:
            return
        source.status = "processing"
        source.error = None
        db.commit()
        db.refresh(source)
        db.expunge(source)

    # No database connection is held during the slow part.
    try:
        found_title, text = _read_source(source)
        passages = extract.split_text(text)
        if not passages:
            raise extract.ExtractionError("No readable text was found.")
        # A link without a title is named after its URL until the page is read.
        title = source.file_name
        if found_title and title == source.file_url:
            title = found_title[:255]
        vectors = ai.embed_many([f"{title}\n{passage}" for passage in passages])
    except (extract.ExtractionError, SoftTimeLimitExceeded) as error:
        _fail(source_id, str(error) or "Indexing took too long.")
        return
    except (ai.AIServiceError, requests.RequestException) as error:
        if getattr(error, "retryable", True) and self.request.retries < MAX_RETRIES:
            raise self.retry(exc=error, countdown=10 * 3**self.request.retries)
        _fail(source_id, str(error))
        return
    except Exception as error:
        _fail(source_id, f"Unexpected error: {error}")
        raise

    # Swap old passages for new ones in one transaction. The row lock makes a
    # concurrent run or delete of the same source wait.
    with SessionLocal() as db:
        source = db.get(KnowledgeBase, source_id, with_for_update=True)
        if source is None:
            return
        db.query(KnowledgeChunk).filter(KnowledgeChunk.source_id == source_id).delete()
        db.add_all(
            KnowledgeChunk(
                source_id=source_id,
                workspace_id=source.workspace_id,
                position=position,
                content=passage,
                embedding=vector,
            )
            for position, (passage, vector) in enumerate(zip(passages, vectors))
        )
        source.file_name = title
        source.status = "ready"
        source.error = None
        source.chunk_count = len(passages)
        mark_knowledge_changed(db, source.workspace_id)
        db.commit()


@celery_app.task(bind=True, name="tasks.index_faq", max_retries=MAX_RETRIES)
def index_faq(self, faq_id: str) -> None:
    with SessionLocal() as db:
        faq = db.get(Faq, faq_id)
        if faq is None:
            return
        question, answer = faq.question, faq.answer
    try:
        vector = ai.embed_text(f"Question: {question}\nAnswer: {answer}")
    except ai.AIServiceError as error:
        if error.retryable and self.request.retries < MAX_RETRIES:
            raise self.retry(exc=error, countdown=10 * 3**self.request.retries)
        raise
    with SessionLocal() as db:
        faq = db.get(Faq, faq_id, with_for_update=True)
        # If it was edited meanwhile, the job queued by that edit will index it.
        if faq is None or (faq.question, faq.answer) != (question, answer):
            return
        faq.embedding = vector
        mark_knowledge_changed(db, faq.workspace_id)
        db.commit()


@celery_app.task(name="tasks.index_pending")
def index_pending() -> None:
    with SessionLocal() as db:
        sources = db.query(KnowledgeBase.id).filter(KnowledgeBase.status == "pending").all()
        faqs = db.query(Faq.id).filter(Faq.embedding.is_(None)).all()
    for (source_id,) in sources:
        enqueue(index_source, source_id)
    for (faq_id,) in faqs:
        enqueue(index_faq, faq_id)


@celery_app.task(name="tasks.reindex_all")
def reindex_all() -> None:
    """Rebuild every embedding, after EMBEDDING_MODEL was changed."""
    with SessionLocal() as db:
        db.query(KnowledgeBase).update({"status": "pending", "error": None})
        db.query(Faq).update({"embedding": None})
        db.commit()
    index_pending()
