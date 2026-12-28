"""The chatbot as a LangGraph graph: how one message becomes one reply.

    check_message ─► check_cache ─► search ─► write_answer ─► match_language ─► save_answer
                                      ▲ │          │
                                      │ └──────────┤ nothing found, or no answer in it
                                      └─ translate_question (once)
                                                   │ still nothing
                                                   ▼
                                           ask_human

Multilingual search normally needs no translation. The two translation steps
are fallbacks: one for a question the search misses, one for an answer that
came back in the wrong language.
"""
import logging
from dataclasses import dataclass
from typing import Optional, TypedDict

from langgraph.graph import END, START, StateGraph
from langgraph.runtime import Runtime
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from config import get_settings
from models import QuestionStat
from services import ai, answer_cache
from services.chatbot.GuardRailService import GuardrailsService
from services.chatbot.RagServices import Passage, RAGService
from utils.questions import detect_language, escalation_message, question_key, same_script

logger = logging.getLogger(__name__)

rag_service = RAGService()


class ChatState(TypedDict, total=False):
    question: str

    # Results
    reply: str
    language: str
    passages: list[Passage]
    similarity: float
    model: str
    from_cache: bool
    guardrail_flags: list[str]
    escalation_reason: Optional[str]
    error: str
    question_key: str  # only set for questions that count towards repeats

    # Working values
    times_asked: int
    english_question: Optional[str]
    translation_tried: bool
    found_new: bool
    cacheable: bool


@dataclass
class ChatContext:
    db: Session
    workspace_id: str
    kb_version: int


def _count_question(context: ChatContext, key: str, question: str, language: str) -> int:
    """Record that a question was asked and return how often it has been."""
    new = insert(QuestionStat).values(
        workspace_id=context.workspace_id, question_key=key, question=question, language=language
    )
    count = context.db.execute(
        new.on_conflict_do_update(
            index_elements=[QuestionStat.workspace_id, QuestionStat.question_key],
            set_={
                "ask_count": QuestionStat.ask_count + 1,
                "last_asked_at": new.excluded.last_asked_at,
            },
        ).returning(QuestionStat.ask_count)
    ).scalar_one()
    context.db.commit()
    return count


def _unavailable(error: ai.AIServiceError) -> ChatState:
    # A person can still help when the AI provider is unavailable.
    logger.error("AI service failed: %s", error)
    return {"escalation_reason": "ai_unavailable", "error": str(error)}


# ---------- Steps ----------

def check_message(state: ChatState) -> ChatState:
    question = state["question"]
    language = detect_language(question)
    passed, flags = GuardrailsService.check_message(question)
    if not passed:
        reply = GuardrailsService.get_guardrail_response(flags)
        return {"language": language, "guardrail_flags": flags, "reply": reply}
    if rag_service.wants_human(question):
        # No question_key: these must not be grouped in the inbox, because one
        # person's reply would be sent to everyone who asked for a human.
        return {"language": language, "escalation_reason": "human_requested"}
    return {"language": language}


def check_cache(state: ChatState, runtime: Runtime[ChatContext]) -> ChatState:
    context, question = runtime.context, state["question"]
    key = question_key(question)
    times_asked = _count_question(context, key, question, state["language"])
    cached = answer_cache.get(context.workspace_id, context.kb_version, key)
    found: ChatState = {"question_key": key, "times_asked": times_asked}
    if cached:
        found |= {"reply": cached["answer"], "similarity": cached["similarity"], "from_cache": True}
    return found


def search(state: ChatState, runtime: Runtime[ChatContext]) -> ChatState:
    text = state.get("english_question") or state["question"]
    try:
        found = rag_service.retrieve(runtime.context.db, text, runtime.context.workspace_id)
    except ai.AIServiceError as error:
        return _unavailable(error)
    seen = {(p.id, p.text) for p in state.get("passages", [])}
    if all((p.id, p.text) in seen for p in found):
        return {"found_new": False, "similarity": state.get("similarity", 0.0)}
    return {
        "found_new": True,
        "passages": found,
        "similarity": max(p.similarity for p in found),
    }


def write_answer(state: ChatState) -> ChatState:
    try:
        reply = rag_service.generate(state["question"], state["passages"])
    except ai.AIServiceError as error:
        return _unavailable(error)
    return {"reply": reply.text, "model": reply.model} if reply else {}


def translate_question(state: ChatState) -> ChatState:
    question = state["question"]
    try:
        english = ai.translate_to_english(question)
    except ai.AIServiceError as error:
        logger.warning("Could not translate the question: %s", error)
        english = question
    changed = question_key(english) != question_key(question)
    return {"translation_tried": True, "english_question": english if changed else None}


def match_language(state: ChatState) -> ChatState:
    question, reply = state["question"], state["reply"]
    if same_script(reply, question):
        return {"cacheable": True}
    try:
        translated = ai.translate_like_question(reply, question)
    except ai.AIServiceError as error:
        # A correct answer in another language is better than none, but the
        # next person asking should get another attempt.
        logger.warning("Could not translate the answer: %s", error)
        return {"cacheable": False}
    return {"reply": translated, "cacheable": same_script(translated, question)}


def save_answer(state: ChatState, runtime: Runtime[ChatContext]) -> None:
    if state["cacheable"] and state["times_asked"] >= get_settings().CACHE_AFTER_ASKS:
        context = runtime.context
        answer_cache.put(
            context.workspace_id,
            context.kb_version,
            state["question_key"],
            {"answer": state["reply"], "similarity": state["similarity"]},
            rag_service.cache_ttl(context.db, context.workspace_id, state["passages"]),
        )


def ask_human(state: ChatState) -> ChatState:
    reason = state.get("escalation_reason") or (
        "no_answer_in_documents" if state.get("passages") else "no_match"
    )
    logger.info("Escalating to a human: %s", reason)
    return {"escalation_reason": reason, "reply": escalation_message(state["language"])}


# ---------- Routes between steps ----------

def after_check(state: ChatState) -> str:
    if state.get("guardrail_flags"):
        return END
    return "ask_human" if state.get("escalation_reason") else "check_cache"


def after_cache(state: ChatState) -> str:
    return END if state.get("from_cache") else "search"


def _try_translation(state: ChatState) -> str:
    return "ask_human" if state.get("translation_tried") else "translate_question"


def after_search(state: ChatState) -> str:
    if state.get("escalation_reason"):
        return "ask_human"
    return "write_answer" if state["found_new"] else _try_translation(state)


def after_answer(state: ChatState) -> str:
    if state.get("escalation_reason"):
        return "ask_human"
    return "match_language" if state.get("reply") else _try_translation(state)


def after_translation(state: ChatState) -> str:
    return "search" if state.get("english_question") else "ask_human"


def _build():
    graph = StateGraph(ChatState, context_schema=ChatContext)
    for step in (
        check_message, check_cache, search, write_answer,
        translate_question, match_language, save_answer, ask_human,
    ):
        graph.add_node(step.__name__, step)

    graph.add_edge(START, "check_message")
    graph.add_conditional_edges("check_message", after_check, [END, "ask_human", "check_cache"])
    graph.add_conditional_edges("check_cache", after_cache, [END, "search"])
    graph.add_conditional_edges(
        "search", after_search, ["write_answer", "translate_question", "ask_human"]
    )
    graph.add_conditional_edges(
        "write_answer", after_answer, ["match_language", "translate_question", "ask_human"]
    )
    graph.add_conditional_edges("translate_question", after_translation, ["search", "ask_human"])
    graph.add_edge("match_language", "save_answer")
    graph.add_edge("save_answer", END)
    graph.add_edge("ask_human", END)
    return graph.compile()


chat_graph = _build()


def answer_message(db: Session, workspace_id: str, kb_version: int, message: str) -> ChatState:
    return chat_graph.invoke(
        {"question": message.strip()}, context=ChatContext(db, workspace_id, kb_version)
    )
