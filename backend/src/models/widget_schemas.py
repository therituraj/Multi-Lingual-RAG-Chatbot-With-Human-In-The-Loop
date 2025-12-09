from pydantic import BaseModel, Field, validator
from typing import Optional, List, Dict
from datetime import datetime

class UIConfigSchema(BaseModel):
    headerColor: str = "#2563eb"
    buttonColor: str = "#2563eb"
    fontFamily: str = "system-ui, -apple-system, sans-serif"
    borderRadius: str = "12px"
    position: str = "bottom-right"
    botName: str = "Chat Support"
    welcomeMessage: str = "👋 Hi! How can I help you today?"
    
    @validator('position')
    def validate_position(cls, v):
        allowed = ['bottom-right', 'bottom-left']
        if v not in allowed:
            raise ValueError(f'position must be one of {allowed}')
        return v

class WidgetCreate(BaseModel):
    widget_name: str = Field(..., min_length=1, max_length=100)
    ui_config: Optional[UIConfigSchema] = None
    allowed_domains: Optional[List[str]] = None

class WidgetUpdate(BaseModel):
    widget_name: Optional[str] = Field(None, min_length=1, max_length=100)
    ui_config: Optional[UIConfigSchema] = None
    allowed_domains: Optional[List[str]] = None
    is_active: Optional[bool] = None

class WidgetResponse(BaseModel):
    id: str
    workspace_id: str
    api_key: str
    widget_name: str
    ui_config: Dict
    is_active: bool
    allowed_domains: Optional[List[str]]
    total_conversations: str
    total_messages: str
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class WidgetConfigResponse(BaseModel):
    """Response for widget configuration (public endpoint)"""
    workspace_id: str
    ui_config: Dict
    bot_name: str
    welcome_message: str

class WidgetEmbedCode(BaseModel):
    """Response containing embed code for the widget"""
    widget_id: str
    api_key: str
    embed_code: str
    instructions: str