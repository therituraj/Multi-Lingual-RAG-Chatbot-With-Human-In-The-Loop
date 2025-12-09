from sqlalchemy import Column, String, Boolean, JSON, DateTime, ForeignKey
from utils.get_db import Base
from datetime import datetime
import uuid
from sqlalchemy.orm import relationship

class ChatbotWidgetDB(Base):
    """
    Chatbot widget configuration for embedding on external websites.
    Each workspace can have multiple chatbot widgets.
    """
    __tablename__ = "chatbot_widgets"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    workspace_id = Column(String, ForeignKey("workspaces.id"), nullable=False)
    
    # Widget identification
    api_key = Column(String, unique=True, nullable=False, index=True)  # For external sites
    widget_name = Column(String, nullable=False)
    
    # UI Configuration
    ui_config = Column(JSON, nullable=False, default={
        "headerColor": "#2563eb",
        "buttonColor": "#2563eb",
        "fontFamily": "system-ui, -apple-system, sans-serif",
        "borderRadius": "12px",
        "position": "bottom-right",
        "botName": "Chat Support",
        "welcomeMessage": "👋 Hi! How can I help you today?"
    })
    
    # Settings
    is_active = Column(Boolean, default=True)
    allowed_domains = Column(JSON, nullable=True)  # List of allowed domains
    rate_limit_per_session = Column(String, default="20/hour")
    
    # Analytics
    total_conversations = Column(String, default="0")
    total_messages = Column(String, default="0")
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    workspace = relationship("WorkspaceDB", back_populates="chatbot_widgets")
    

# Add to WorkspaceDB model (in your existing workspace model file):
# chatbot_widgets = relationship("ChatbotWidgetDB", back_populates="workspace")