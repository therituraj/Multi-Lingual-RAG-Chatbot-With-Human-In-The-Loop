from typing import List
from sqlalchemy.orm import Session
from fastapi import HTTPException
from models.faqs_db import FaqDB
from models.faqs import FaqsCreate, FaqsUpdate
from huggingface_hub import InferenceClient
import logging

logger = logging.getLogger(__name__)

# Initialize HF client for embeddings
HF_API_KEY = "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"
client = InferenceClient(api_key=HF_API_KEY)

def embed_text(text: str) -> List[float]:
    """Generate embedding for text using HuggingFace."""
    try:
        response = client.feature_extraction(
            model="BAAI/bge-base-en-v1.5",
            inputs=text
        )
        # Handle different response formats
        if isinstance(response, list):
            if len(response) > 0:
                if isinstance(response[0], list):
                    return response[0]
            return response
        return response
    except Exception as e:
        logger.error(f"Error generating embedding: {str(e)}")
        raise

def create_faq(db: Session, faq: FaqsCreate, workspace_id: str) -> FaqDB:
    """Create a new FAQ with embedding."""
    try:
        # Combine question and answer for better semantic search
        text = f"Question: {faq.question}\nAnswer: {faq.answer}"
        
        # Generate pgvector embedding
        logger.info(f"Generating embedding for FAQ: {faq.question[:50]}...")
        embedding = embed_text(text)
        
        db_faq = FaqDB(
            question=faq.question,
            answer=faq.answer,
            category=faq.category,
            embedding=embedding,
            is_published=faq.is_published,
            workspace_id=workspace_id
        )
        
        db.add(db_faq)
        db.commit()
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
        
        # Regenerate embedding if content changed
        if content_changed:
            logger.info(f"Content changed for FAQ {faq_id}, regenerating embedding")
            text = f"Question: {db_faq.question}\nAnswer: {db_faq.answer}"
            db_faq.embedding = embed_text(text)
        
        db.commit()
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

def bulk_upload_faqs(db: Session, faqs: List[FaqsCreate], workspace_id: str) -> List[FaqDB]:
    """
    Bulk upload multiple FAQs.
    Useful for importing from CSV or other sources.
    """
    try:
        created_faqs = []
        
        for faq_data in faqs:
            text = f"Question: {faq_data.question}\nAnswer: {faq_data.answer}"
            embedding = embed_text(text)
            
            db_faq = FaqDB(
                question=faq_data.question,
                answer=faq_data.answer,
                category=faq_data.category,
                embedding=embedding,
                is_published=faq_data.is_published,
                workspace_id=workspace_id
            )
            
            db.add(db_faq)
            created_faqs.append(db_faq)
        
        db.commit()
        
        logger.info(f"Bulk uploaded {len(created_faqs)} FAQs to workspace {workspace_id}")
        return created_faqs
        
    except Exception as e:
        logger.error(f"Error in bulk upload: {str(e)}")
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Error bulk uploading FAQs: {str(e)}")