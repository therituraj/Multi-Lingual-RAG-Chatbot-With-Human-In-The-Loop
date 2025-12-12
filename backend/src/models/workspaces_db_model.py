from sqlalchemy import Column, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from utils.get_db import Base
from datetime import datetime
import uuid

class WorkspaceDB(Base):
    __tablename__ = "workspaces"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, nullable=False)
    avatar = Column(String, nullable=True)

    # Relationship user can have many workspaces
    user_id = Column(String, ForeignKey("users.id"), nullable=False)

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    faqs = relationship("FaqDB", back_populates="workspace")
    user = relationship("UserDB", back_populates="workspaces")
    knowledge_base_files = relationship("KnowledgeBase", back_populates="workspace", cascade="all, delete-orphan")
    chatbot_widgets = relationship(
        "ChatbotWidgetDB",
        back_populates="workspace",
        cascade="all, delete-orphan"
    )   
