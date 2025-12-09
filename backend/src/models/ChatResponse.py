from pydantic import BaseModel, Field
from typing import Optional, List, Dict
from datetime import datetime

class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000)
    session_id: str
    workspace_id: str
    user_id: Optional[str] = None

class FaqMatch(BaseModel):
    faq_id: str
    question: str
    answer: str
    category: str
    similarity_score: float

class ChatResponse(BaseModel):
    response: str
    session_id: str
    escalated_to_human: bool = False
    escalation_reason: Optional[str] = None
    matched_faqs: Optional[List[FaqMatch]] = None
    confidence_score: Optional[float] = None
    log_id: str

class HumanFallbackRequest(BaseModel):
    log_id: str
    human_agent_id: str
    human_response: str

class HumanFallbackResponse(BaseModel):
    log_id: str
    resolved: bool
    message: str

