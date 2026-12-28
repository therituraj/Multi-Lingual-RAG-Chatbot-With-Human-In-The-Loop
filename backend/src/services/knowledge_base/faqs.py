from typing import List
from sqlalchemy.orm import Session
from fastapi import HTTPException
from models.faqs_db import FaqDB
from models.faqs import FaqsCreate, FaqsUpdate
from tasks import enqueue, index_faq
from utils.workspace_access import get_owned_workspace, mark_knowledge_changed
import logging

logger = logging.getLogger(__name__)

def create_faq(db: Session, faq: FaqsCreate, workspace_id: str) -> FaqDB:
    """Create a new FAQ. The worker generates its embedding."""
    try:
        db_faq = FaqDB(
            question=faq.question,
            answer=faq.answer,
            category=faq.category,
            is_published=faq.is_published,
            workspace_id=workspace_id
        )
        
        db.add(db_faq)
        db.commit()
        enqueue(index_faq, db_faq.id)
        db.refresh(db_faq)
        
        logger.info(f"Created FAQ {db_faq.id} in workspace {workspace_id}")
        return db_faq
        
    except Exception as e:
        logger.error(f"Error creating FAQ: {str(e)}")
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Error creating FAQ: {str(e)}")

def get_faqs(db: Session, workspace_id: str) -> List[FaqDB]:
    """Get all FAQs for a workspace."""
    return db.query(FaqDB).filter(FaqDB.workspace_id == workspace_id).all()

def get_owned_faq(db: Session, faq_id: str, user) -> FaqDB:
    """Get an FAQ, or 404 if it is in someone else's workspace."""
    faq = get_faq(db, faq_id)
    get_owned_workspace(db, faq.workspace_id, user)
    return faq

def get_faq(db: Session, faq_id: str) -> FaqDB:
    """Get a single FAQ by ID."""
    faq = db.query(FaqDB).filter(FaqDB.id == faq_id).first()
    if not faq:
        raise HTTPException(status_code=404, detail="FAQ not found")
    return faq

def update_faq(db: Session, faq_id: str, faq_data: FaqsUpdate) -> FaqDB:
    """Update an existing FAQ and regenerate embedding if content changed."""
    try:
        db_faq = get_faq(db, faq_id)
        
        update_data = faq_data.dict(exclude_unset=True)
        
        # Check if question or answer changed - need to regenerate embedding
        content_changed = (
            'question' in update_data or 
            'answer' in update_data
        )
        
        # Apply updates
        for key, value in update_data.items():
            setattr(db_faq, key, value)
        
        # The old embedding no longer matches; the worker generates a new one
        if content_changed:
            db_faq.embedding = None
        
        mark_knowledge_changed(db, db_faq.workspace_id)
        db.commit()
        if content_changed:
            enqueue(index_faq, db_faq.id)
        db.refresh(db_faq)
        
        logger.info(f"Updated FAQ {faq_id}")
        return db_faq
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating FAQ: {str(e)}")
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Error updating FAQ: {str(e)}")

def delete_faq(db: Session, faq_id: str):
    """Delete an FAQ."""
    try:
        db_faq = get_faq(db, faq_id)
        mark_knowledge_changed(db, db_faq.workspace_id)
        db.delete(db_faq)
        db.commit()
        logger.info(f"Deleted FAQ {faq_id}")
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting FAQ: {str(e)}")
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Error deleting FAQ: {str(e)}")

def toggle_publish(db: Session, faq_id: str) -> FaqDB:
    """Toggle the published status of an FAQ."""
    try:
        db_faq = get_faq(db, faq_id)
        db_faq.is_published = not db_faq.is_published
        mark_knowledge_changed(db, db_faq.workspace_id)
        db.commit()
        db.refresh(db_faq)
        
        logger.info(f"Toggled publish status for FAQ {faq_id} to {db_faq.is_published}")
        return db_faq
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error toggling publish status: {str(e)}")
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Error toggling FAQ: {str(e)}")
