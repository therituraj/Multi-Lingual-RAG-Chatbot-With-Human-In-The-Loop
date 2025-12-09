from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from utils.get_db import get_db
from utils.auth import get_current_user
from models.widget_schemas import (
    WidgetCreate,
    WidgetUpdate,
    WidgetResponse,
    WidgetConfigResponse,
    WidgetEmbedCode
)
from services.widget_service import WidgetService
from typing import List
import logging

logger = logging.getLogger(__name__)
router = APIRouter()

# ========== AUTHENTICATED ENDPOINTS (Widget Management) ==========

@router.post("/widgets", response_model=WidgetResponse)
async def create_widget(
    widget: WidgetCreate,
    workspace_id: str,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """
    Create a new chatbot widget for a workspace.
    Returns the widget with generated API key.
    """
    logger.info(f"Creating widget for workspace {workspace_id}")
    return WidgetService.create_widget(db, workspace_id, widget)


@router.get("/widgets", response_model=List[WidgetResponse])
async def list_widgets(
    workspace_id: str,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """Get all widgets for a workspace."""
    logger.info(f"Fetching widgets for workspace {workspace_id}")
    return WidgetService.get_widgets(db, workspace_id)


@router.get("/widgets/{widget_id}", response_model=WidgetResponse)
async def get_widget(
    widget_id: str,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """Get a specific widget by ID."""
    return WidgetService.get_widget(db, widget_id)


@router.put("/widgets/{widget_id}", response_model=WidgetResponse)
async def update_widget(
    widget_id: str,
    widget: WidgetUpdate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """Update a widget's configuration."""
    logger.info(f"Updating widget {widget_id}")
    return WidgetService.update_widget(db, widget_id, widget)


@router.delete("/widgets/{widget_id}")
async def delete_widget(
    widget_id: str,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """Delete a widget."""
    logger.info(f"Deleting widget {widget_id}")
    WidgetService.delete_widget(db, widget_id)
    return {"message": "Widget deleted successfully"}


@router.post("/widgets/{widget_id}/regenerate-key", response_model=WidgetResponse)
async def regenerate_api_key(
    widget_id: str,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """
    Regenerate API key for a widget.
    This will invalidate the old key.
    """
    logger.info(f"Regenerating API key for widget {widget_id}")
    return WidgetService.regenerate_api_key(db, widget_id)


@router.get("/widgets/{widget_id}/embed-code", response_model=WidgetEmbedCode)
async def get_embed_code(
    widget_id: str,
    request: Request,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """
    Get the embed code for a widget to place on external websites.
    """
    # Get base URL from request
    base_url = f"{request.url.scheme}://{request.url.netloc}"
    
    widget = WidgetService.get_widget(db, widget_id)
    embed_code = WidgetService.get_embed_code(db, widget_id, base_url)
    
    instructions = f"""
# How to Embed the Chatbot

## Step 1: Copy the Code
Copy the code snippet below and paste it into your website's HTML, 
just before the closing </body> tag.

## Step 2: Test It
Open your website and you should see a chat button in the {widget.ui_config.get('position', 'bottom-right')}.

## Step 3: Customize (Optional)
You can customize the widget's appearance in the dashboard.

## Important Notes:
- The widget works on any website
- Make sure to add your domain to the allowed domains list for security
- The widget is {'' if widget.is_active else 'currently INACTIVE - enable it in settings'}

## Need Help?
Contact support if you have any issues with the integration.
    """.strip()
    
    return WidgetEmbedCode(
        widget_id=widget.id,
        api_key=widget.api_key,
        embed_code=embed_code,
        instructions=instructions
    )


# ========== PUBLIC ENDPOINTS (Used by Widget) ==========

@router.get("/widget/config/{api_key}", response_model=WidgetConfigResponse)
async def get_widget_config(
    api_key: str,
    db: Session = Depends(get_db)
):
    """
    Public endpoint - Get widget configuration by API key.
    This is called by the embedded widget to load its settings.
    """
    try:
        widget = WidgetService.get_widget_by_api_key(db, api_key)
        
        return WidgetConfigResponse(
            workspace_id=widget.workspace_id,
            ui_config=widget.ui_config,
            bot_name=widget.ui_config.get('botName', 'Chat Support'),
            welcome_message=widget.ui_config.get('welcomeMessage', '👋 Hi! How can I help you today?')
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching widget config: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail="Error loading widget configuration"
        )