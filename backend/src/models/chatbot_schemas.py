from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from uuid import UUID


# UI Configuration Schema
class UIConfig(BaseModel):
    headerColor: str = "#2563eb"
    buttonColor: str = "#2563eb"
    fontFamily: str = "system-ui, -apple-system, sans-serif"
    borderRadius: str = "12px"
    position: str = "bottom-right"
    botName: str = "Chat Support"
    welcomeMessage: str = "👋 Hi! How can I help you today?"


# Widget Schemas
class WidgetCreate(BaseModel):
    widget_name: str = Field(..., min_length=1, max_length=200)
    ui_config: Optional[Dict[str, Any]] = None
    allowed_domains: Optional[List[str]] = None


class WidgetUpdate(BaseModel):
    widget_name: Optional[str] = None
    ui_config: Optional[Dict[str, Any]] = None
    is_active: Optional[bool] = None
    allowed_domains: Optional[List[str]] = None


class WidgetResponse(BaseModel):
    id: UUID
    workspace_id: str
    api_key: str
    widget_name: str
    ui_config: Dict[str, Any]
    is_active: bool
    allowed_domains: Optional[List[str]]
    total_conversations: int
    total_messages: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


# Chat Schemas
class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000)
    session_id: str
    workspace_id: str
    user_id: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None


class FaqMatch(BaseModel):
    faq_id: UUID
    question: str
    answer: str
    category: Optional[str]
    similarity_score: float


class ChatResponse(BaseModel):
    response: str
    session_id: str
    escalated_to_human: bool = False
    escalation_reason: Optional[str] = None
    matched_faqs: Optional[List[FaqMatch]] = None
    confidence_score: Optional[float] = None
    log_id: UUID


# Human Fallback Schemas
class HumanFallbackRequest(BaseModel):
    log_id: UUID
    human_agent_id: str
    human_response: str


class HumanFallbackResponse(BaseModel):
    log_id: UUID
    resolved: bool
    message: str


# FAQ Schemas
class FAQCreate(BaseModel):
    question: str = Field(..., min_length=1)
    answer: str = Field(..., min_length=1)
    category: Optional[str] = None
    tags: Optional[List[str]] = None
    priority: int = 0


class FAQUpdate(BaseModel):
    question: Optional[str] = None
    answer: Optional[str] = None
    category: Optional[str] = None
    tags: Optional[List[str]] = None
    priority: Optional[int] = None
    is_active: Optional[bool] = None


class FAQResponse(BaseModel):
    id: UUID
    workspace_id: str
    question: str
    answer: str
    category: Optional[str]
    tags: Optional[List[str]]
    priority: int
    is_active: bool
    times_retrieved: int
    times_helpful: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


# Analytics Schemas
class WidgetAnalytics(BaseModel):
    widget_id: UUID
    widget_name: str
    total_conversations: int
    total_messages: int
    is_active: bool
    total_interactions: int
    escalated_count: int
    escalation_rate: float
    avg_response_time_ms: float
    guardrail_failures: int
    created_at: datetime


class ChatLogResponse(BaseModel):
    id: UUID
    session_id: str
    workspace_id: str
    widget_id: Optional[UUID]
    user_message: str
    bot_response: Optional[str]
    similarity_score: Optional[float]
    passed_guardrails: bool
    escalated_to_human: bool
    escalation_reason: Optional[str]
    resolved_by_human: bool
    response_time_ms: Optional[int]
    created_at: datetime
    
    class Config:
        from_attributes = True


class EscalatedChatResponse(BaseModel):
    log_id: UUID
    session_id: str
    user_message: str
    bot_response: Optional[str]
    escalation_reason: Optional[str]
    resolved: bool
    human_response: Optional[str]
    created_at: str


class AnalyticsResponse(BaseModel):
    workspace_id: str
    total_chats: int
    total_escalations: int
    escalation_rate: float
    avg_response_time_ms: float
    guardrail_pass_rate: float
    most_common_categories: List[Dict[str, Any]]