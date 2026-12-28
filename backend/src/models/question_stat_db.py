from datetime import datetime

from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, Text

from utils.get_db import Base


class QuestionStat(Base):
    """How often each question has been asked in a workspace."""

    __tablename__ = "question_stats"

    workspace_id = Column(
        String, ForeignKey("workspaces.id", ondelete="CASCADE"), primary_key=True
    )
    question_key = Column(String(64), primary_key=True)
    question = Column(Text, nullable=False)
    language = Column(String(8), nullable=False)
    ask_count = Column(Integer, nullable=False, default=1)
    last_asked_at = Column(DateTime, nullable=False, default=datetime.utcnow)
