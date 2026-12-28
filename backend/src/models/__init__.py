"""Models package exports.

This module re-exports the SQLAlchemy ORM model classes using the
conventional names other parts of the codebase expect (e.g. `User`,
`Workspace`, `KnowledgeBase`). Some model files use names like
`UserDB`/`WorkspaceDB` — this shim keeps backwards compatibility.
"""
from .user_db_model import UserDB as User
from .workspaces_db_model import WorkspaceDB as Workspace
from .knowledge_base_db import KnowledgeBase
from .knowledge_chunk_db import KnowledgeChunk
from .question_stat_db import QuestionStat
from .faqs_db import FaqDB as Faq
from .ChatLogDB import ChatLogDB as ChatLog
from .chatbot_widget_db import ChatbotWidgetDB as ChatbotWidget

__all__ = [
    "KnowledgeBase",
    "KnowledgeChunk",
    "QuestionStat",
    "User",
    "Workspace",
    "Faq",
    "ChatLog",
    "ChatbotWidget",
]
