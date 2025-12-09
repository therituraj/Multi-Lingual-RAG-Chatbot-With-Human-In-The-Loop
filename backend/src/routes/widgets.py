from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from utils.get_db import get_db
from utils.auth import get_current_user
from models.chatbot_schemas import WidgetCreate, WidgetUpdate, WidgetResponse
from services.chatbot.widget_service import WidgetService
from typing import List, Optional
import logging

logger = logging.getLogger(__name__)

router = APIRouter()


@router.post("/widgets", response_model=WidgetResponse)
async def create_widget(
    widget: WidgetCreate,
    workspace_id: str,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """
    Create a new chatbot widget for a workspace.
    """
    try:
        logger.info(f"Creating widget for workspace {workspace_id}")
        
        # Verify user has access to workspace
        # Add your workspace verification logic here
        
        new_widget = WidgetService.create_widget(
            db=db,
            workspace_id=workspace_id,
            widget_data=widget
        )
        
        return new_widget
        
    except Exception as e:
        logger.error(f"Error creating widget: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )


@router.get("/widgets", response_model=List[WidgetResponse])
async def get_widgets(
    workspace_id: str,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """
    Get all widgets for a workspace.
    """
    try:
        logger.info(f"Fetching widgets for workspace {workspace_id}")
        
        widgets = WidgetService.get_widgets_by_workspace(
            db=db,
            workspace_id=workspace_id
        )
        
        return widgets
        
    except Exception as e:
        logger.error(f"Error fetching widgets: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )


@router.get("/widgets/{widget_id}", response_model=WidgetResponse)
async def get_widget(
    widget_id: str,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """
    Get a specific widget by ID.
    """
    try:
        widget = WidgetService.get_widget_by_id(db=db, widget_id=widget_id)
        
        if not widget:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Widget not found"
            )
        
        return widget
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching widget: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )


@router.put("/widgets/{widget_id}", response_model=WidgetResponse)
async def update_widget(
    widget_id: str,
    widget_update: WidgetUpdate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """
    Update a widget (e.g., toggle active status, update UI config).
    """
    try:
        logger.info(f"Updating widget {widget_id}")
        
        updated_widget = WidgetService.update_widget(
            db=db,
            widget_id=widget_id,
            widget_data=widget_update
        )
        
        if not updated_widget:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Widget not found"
            )
        
        return updated_widget
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating widget: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )


@router.delete("/widgets/{widget_id}")
async def delete_widget(
    widget_id: str,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """
    Delete a widget.
    """
    try:
        logger.info(f"Deleting widget {widget_id}")
        
        success = WidgetService.delete_widget(db=db, widget_id=widget_id)
        
        if not success:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Widget not found"
            )
        
        return {"message": "Widget deleted successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting widget: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )


@router.get("/widget/config/{api_key}")
async def get_widget_config(
    api_key: str,
    db: Session = Depends(get_db)
):
    """
    Public endpoint to get widget configuration by API key.
    Used by the embedded widget to fetch UI config.
    No authentication required - uses API key validation.
    """
    try:
        logger.info(f"Fetching widget config for API key")
        
        widget = WidgetService.get_widget_by_api_key(db=db, api_key=api_key)
        
        if not widget.is_active:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Widget is not active"
            )
        
        return {
            "widget_id": widget.id,
            "workspace_id": widget.workspace_id,
            "ui_config": widget.ui_config,
            "bot_name": widget.ui_config.get("botName", "Chat Support"),
            "welcome_message": widget.ui_config.get("welcomeMessage", "👋 Hi! How can I help you today?")
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching widget config: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )


@router.get("/widgets/{widget_id}/analytics")
async def get_widget_analytics(
    widget_id: str,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """
    Get analytics for a specific widget.
    """
    try:
        widget = WidgetService.get_widget_by_id(db=db, widget_id=widget_id)
        
        if not widget:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Widget not found"
            )
        
        # Get conversation and message stats
        analytics = WidgetService.get_widget_analytics(db=db, widget_id=widget_id)
        
        return {
            "widget_id": widget_id,
            "widget_name": widget.widget_name,
            "total_conversations": widget.total_conversations,
            "total_messages": widget.total_messages,
            "is_active": widget.is_active,
            "created_at": widget.created_at,
            **analytics
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching widget analytics: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )