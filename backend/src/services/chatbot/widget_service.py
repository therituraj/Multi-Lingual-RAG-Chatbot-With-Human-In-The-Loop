from sqlalchemy.orm import Session
from models.chatbot_widget_db import ChatbotWidgetDB
from models.widget_schemas import WidgetCreate, WidgetUpdate
from fastapi import HTTPException
from typing import List, Optional
import secrets
import logging

logger = logging.getLogger(__name__)

class WidgetService:
    """Service for managing chatbot widgets."""
    
    @staticmethod
    def generate_api_key() -> str:
        """Generate a secure API key for the widget."""
        return f"chatbot_{secrets.token_urlsafe(32)}"
    
    @staticmethod
    def create_widget(
        db: Session,
        workspace_id: str,
        widget_data: WidgetCreate
    ) -> ChatbotWidgetDB:
        """Create a new chatbot widget."""
        try:
            # Generate unique API key
            api_key = WidgetService.generate_api_key()
            
            # Prepare UI config
            ui_config = widget_data.ui_config.dict() if widget_data.ui_config else {
                "headerColor": "#2563eb",
                "buttonColor": "#2563eb",
                "fontFamily": "system-ui, -apple-system, sans-serif",
                "borderRadius": "12px",
                "position": "bottom-right",
                "botName": "Chat Support",
                "welcomeMessage": "👋 Hi! How can I help you today?"
            }
            
            widget = ChatbotWidgetDB(
                workspace_id=workspace_id,
                api_key=api_key,
                widget_name=widget_data.widget_name,
                ui_config=ui_config,
                allowed_domains=widget_data.allowed_domains
            )
            
            db.add(widget)
            db.commit()
            db.refresh(widget)
            
            logger.info(f"Created widget {widget.id} for workspace {workspace_id}")
            return widget
            
        except Exception as e:
            logger.error(f"Error creating widget: {str(e)}")
            db.rollback()
            raise HTTPException(status_code=500, detail=f"Error creating widget: {str(e)}")
    
    @staticmethod
    def get_widgets(db: Session, workspace_id: str) -> List[ChatbotWidgetDB]:
        """Get all widgets for a workspace."""
        return db.query(ChatbotWidgetDB).filter(
            ChatbotWidgetDB.workspace_id == workspace_id
        ).all()
    
    @staticmethod
    def get_widget(db: Session, widget_id: str) -> Optional[ChatbotWidgetDB]:
        """Get a widget by ID."""
        widget = db.query(ChatbotWidgetDB).filter(
            ChatbotWidgetDB.id == widget_id
        ).first()
        
        if not widget:
            raise HTTPException(status_code=404, detail="Widget not found")
        
        return widget
    
    @staticmethod
    def get_widget_by_api_key(db: Session, api_key: str) -> Optional[ChatbotWidgetDB]:
        """Get a widget by API key (for public widget config endpoint)."""
        widget = db.query(ChatbotWidgetDB).filter(
            ChatbotWidgetDB.api_key == api_key,
            ChatbotWidgetDB.is_active == True
        ).first()
        
        if not widget:
            raise HTTPException(status_code=404, detail="Widget not found or inactive")
        
        return widget
    
    @staticmethod
    def update_widget(
        db: Session,
        widget_id: str,
        widget_data: WidgetUpdate
    ) -> ChatbotWidgetDB:
        """Update a widget."""
        try:
            widget = WidgetService.get_widget(db, widget_id)
            
            update_data = widget_data.dict(exclude_unset=True)
            
            # Handle UI config update
            if 'ui_config' in update_data and update_data['ui_config']:
                # Merge with existing config
                current_config = widget.ui_config or {}
                new_config = update_data['ui_config']
                merged_config = {**current_config, **new_config}
                widget.ui_config = merged_config
                del update_data['ui_config']
            
            # Apply other updates
            for key, value in update_data.items():
                setattr(widget, key, value)
            
            db.commit()
            db.refresh(widget)
            
            logger.info(f"Updated widget {widget_id}")
            return widget
            
        except HTTPException:
            raise
        except Exception as e:
            logger.error(f"Error updating widget: {str(e)}")
            db.rollback()
            raise HTTPException(status_code=500, detail=f"Error updating widget: {str(e)}")
    
    @staticmethod
    def delete_widget(db: Session, widget_id: str):
        """Delete a widget."""
        try:
            widget = WidgetService.get_widget(db, widget_id)
            db.delete(widget)
            db.commit()
            
            logger.info(f"Deleted widget {widget_id}")
            return True
            
        except HTTPException:
            raise
        except Exception as e:
            logger.error(f"Error deleting widget: {str(e)}")
            db.rollback()
            raise HTTPException(status_code=500, detail=f"Error deleting widget: {str(e)}")
    
    @staticmethod
    def regenerate_api_key(db: Session, widget_id: str) -> ChatbotWidgetDB:
        """Regenerate API key for a widget."""
        try:
            widget = WidgetService.get_widget(db, widget_id)
            
            # Generate new API key
            widget.api_key = WidgetService.generate_api_key()
            
            db.commit()
            db.refresh(widget)
            
            logger.info(f"Regenerated API key for widget {widget_id}")
            return widget
            
        except HTTPException:
            raise
        except Exception as e:
            logger.error(f"Error regenerating API key: {str(e)}")
            db.rollback()
            raise HTTPException(status_code=500, detail=f"Error regenerating API key: {str(e)}")
    
    @staticmethod
    def get_embed_code(db: Session, widget_id: str, base_url: str) -> str:
        """Generate embed code for a widget."""
        widget = WidgetService.get_widget(db, widget_id)
        
        # Generate the embed code
        embed_code = f'''<!-- Chatbot Widget - {widget.widget_name} -->
<script>
  (function() {{
    window.chatbotConfig = {{
      apiKey: "{widget.api_key}",
      chatbotId: "{widget.id}",
      baseUrl: "{base_url}"
    }};
    var script = document.createElement('script');
    script.src = "{base_url}/chatbot-widget.js";
    script.async = true;
    document.head.appendChild(script);
  }})();
</script>'''
        
        return embed_code

    @staticmethod
    def get_widget_analytics(db: Session, widget_id: str) -> dict:
        """Get analytics for a widget."""
        # For now return empty dict as basic stats are on the widget model
        # Expand this method when more granular analytics are added
        return {}
    
    @staticmethod
    def increment_message_count(db: Session, widget_id: str):
        """Increment message count for analytics."""
        try:
            widget = db.query(ChatbotWidgetDB).filter(
                ChatbotWidgetDB.id == widget_id
            ).first()
            
            if widget:
                current_count = int(widget.total_messages or "0")
                widget.total_messages = str(current_count + 1)
                db.commit()
                
        except Exception as e:
            logger.error(f"Error incrementing message count: {str(e)}")
            # Don't raise exception - analytics failure shouldn't break chat