from sqlalchemy import Column, String, Text, DateTime, Boolean, Float, JSON
from utils.get_db import Base
from datetime import datetime
import uuid

class ChatLogDB(Base):
    __tablename__ = "chat_logs"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    session_id = Column(String, nullable=False, index=True)
    workspace_id = Column(String, nullable=False, index=True)
    user_message = Column(Text, nullable=False)
    bot_response = Column(Text, nullable=True)
    
    # Hash of the normalised question, used to group repeats
    question_key = Column(String(64), nullable=True, index=True)
    language = Column(String(8), nullable=True)
    served_from_cache = Column(Boolean, nullable=False, default=False, server_default="false")

    # RAG specific fields
    retrieved_faqs = Column(JSON, nullable=True)  # Store matched FAQ IDs and scores
    similarity_score = Column(Float, nullable=True)
    
    # Guardrails fields
    passed_guardrails = Column(Boolean, default=True)
    guardrail_flags = Column(JSON, nullable=True)  # Store what was flagged
    
    # Human fallback fields
    escalated_to_human = Column(Boolean, default=False)
    escalation_reason = Column(String, nullable=True)
    human_agent_id = Column(String, nullable=True)
    resolved_by_human = Column(Boolean, default=False)
    human_response = Column(Text, nullable=True)
    
    # Metadata
    response_time_ms = Column(Float, nullable=True)
    model_used = Column(String, nullable=True)
    error_message = Column(Text, nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)