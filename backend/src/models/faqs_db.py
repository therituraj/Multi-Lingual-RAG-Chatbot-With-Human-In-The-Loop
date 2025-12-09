from sqlalchemy import Column, String, Boolean, Integer, DateTime, ForeignKey
from utils.get_db import Base
from datetime import datetime
import uuid
from sqlalchemy.orm import relationship
from pgvector.sqlalchemy import Vector


class FaqDB(Base):
    __tablename__ = "faqs"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    question = Column(String, nullable=False)
    answer = Column(String, nullable=False)
    category = Column(String, nullable=False)
    is_published = Column(Boolean, default=False)
    views = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    embedding = Column(Vector(dim=1536), nullable=False)
    workspace_id = Column(String, ForeignKey("workspaces.id"), nullable=False)

    workspace = relationship("WorkspaceDB", back_populates="faqs")