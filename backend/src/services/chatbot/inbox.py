"""Questions the bot could not answer, waiting for a person."""
from sqlalchemy import func
from sqlalchemy.orm import Session

from models import ChatLog, Faq
from utils.workspace_access import mark_knowledge_changed

# Rows from before questions were hashed count as their own question.
_group = func.coalesce(ChatLog.question_key, ChatLog.id)


def list_questions(db: Session, workspace_id: str, resolved: bool, limit: int = 100) -> list[dict]:
    """One entry per distinct question, most asked first."""
    grouped = (
        db.query(
            _group.label("grp"),
            func.count().label("asked"),
            func.max(ChatLog.created_at).label("last_asked"),
        )
        .filter(
            ChatLog.workspace_id == workspace_id,
            ChatLog.escalated_to_human.is_(True),
            func.coalesce(ChatLog.resolved_by_human, False) == resolved,
        )
        .group_by(_group)
        .subquery()
    )
    order = (
        [grouped.c.last_asked.desc()]
        if resolved
        else [grouped.c.asked.desc(), grouped.c.last_asked.desc()]
    )
    rows = (
        db.query(ChatLog, grouped.c.asked)
        .join(grouped, (_group == grouped.c.grp) & (ChatLog.created_at == grouped.c.last_asked))
        .filter(
            ChatLog.workspace_id == workspace_id,
            ChatLog.escalated_to_human.is_(True),
            func.coalesce(ChatLog.resolved_by_human, False) == resolved,
        )
        .order_by(*order, ChatLog.id)
        .limit(limit)
    )
    return [
        {
            "log_id": log.id,
            "question": log.user_message,
            "language": log.language,
            "reason": log.escalation_reason,
            "times_asked": asked,
            "last_asked_at": log.created_at,
            "answer": log.human_response,
        }
        for log, asked in rows
    ]


def reply(
    db: Session,
    log: ChatLog,
    agent_id: str,
    answer: str,
    add_to_knowledge: bool,
    category: str = "General",
) -> tuple[int, str | None]:
    """Answer this question for everyone waiting on it.

    Returns (people answered, id of the new FAQ if one was created).
    """
    waiting = db.query(ChatLog).filter(
        ChatLog.workspace_id == log.workspace_id,
        ChatLog.escalated_to_human.is_(True),
        func.coalesce(ChatLog.resolved_by_human, False).is_(False),
    )
    if log.question_key:
        waiting = waiting.filter(ChatLog.question_key == log.question_key)
    else:
        waiting = waiting.filter(ChatLog.id == log.id)
    answered = waiting.update(
        {"human_response": answer, "human_agent_id": agent_id, "resolved_by_human": True},
        synchronize_session=False,
    )

    faq_id = None
    if add_to_knowledge:
        faq = Faq(
            workspace_id=log.workspace_id,
            question=log.user_message,
            answer=answer,
            category=category,
            is_published=True,
        )
        db.add(faq)
        db.flush()
        faq_id = faq.id
        mark_knowledge_changed(db, log.workspace_id)
    db.commit()
    return answered, faq_id
