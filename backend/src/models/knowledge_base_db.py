from sqlalchemy import Column, String, Boolean, Integer, DateTime
from utils.get_db import Base
from datetime import datetime
import uuid
from sqlalchemy.orm import relationship

class FaqDB(Base):
    __tablename__ = "faqs"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    question = Column(String, nullable=False)
    answer = Column(String, nullable=False)
    is_published = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.timezone.utcnow)
    updated_at = Column(DateTime, default=datetime.timezone.utcnow, onupdate=datetime.timezone.utcnow)
    user_id = relationship("UserDB", back_populates="faqs", cascade="all, delete")
    workspaces = relationship("WorkspaceDB", back_populates="user", cascade="all, delete")