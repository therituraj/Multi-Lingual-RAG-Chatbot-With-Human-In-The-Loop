"""Models package exports.

This module re-exports the SQLAlchemy ORM model classes using the
conventional names other parts of the codebase expect (e.g. `User`,
`Workspace`, `KnowledgeBase`). Some model files use names like
`UserDB`/`WorkspaceDB` — this shim keeps backwards compatibility.
"""
from .user_db_model import UserDB as User
from .workspaces_db_model import WorkspaceDB as Workspace
from .knowledge_base_db import KnowledgeBase
from .faqs_db import FaqDB as Faq
from .ChatLogDB import ChatLogDB as ChatLog
from .chatbot_widget_db import ChatbotWidgetDB as ChatbotWidget

__all__ = [
    "KnowledgeBase",
    "User",
    "Workspace",
    "Faq",
    "ChatLog",
    "ChatbotWidget",
]
