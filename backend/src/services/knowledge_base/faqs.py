from sqlalchemy.orm import Session
from models.knowledge_base_db import FaqDB
from models.knowledge_base import FaqsCreate, FaqsUpdate
from fastapi import HTTPException
from typing import List

def create_faq(db: Session, faq: FaqsCreate, workspace_id: str) -> FaqDB:
    db_faq = FaqDB(
        question=faq.question,
        answer=faq.answer,
        category=faq.category,
        is_published=faq.is_published,
        workspace_id=workspace_id
    )
    db.add(db_faq)
    db.commit()
    db.refresh(db_faq)
    return db_faq

def get_faqs(db: Session, workspace_id: str) -> List[FaqDB]:
    return db.query(FaqDB).filter(FaqDB.workspace_id == workspace_id).all()

def get_faq(db: Session, faq_id: str) -> FaqDB:
    return db.query(FaqDB).filter(FaqDB.id == faq_id).first()

def update_faq(db: Session, faq_id: str, faq_data: FaqsUpdate) -> FaqDB:
    db_faq = get_faq(db, faq_id)
    if not db_faq:
        raise HTTPException(status_code=404, detail="FAQ not found")
    
    update_data = faq_data.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_faq, key, value)
    
    db.commit()
    db.refresh(db_faq)
    return db_faq

def delete_faq(db: Session, faq_id: str):
    db_faq = get_faq(db, faq_id)
    if not db_faq:
        raise HTTPException(status_code=404, detail="FAQ not found")
    
    db.delete(db_faq)
    db.commit()

def toggle_publish(db: Session, faq_id: str) -> FaqDB:
    db_faq = get_faq(db, faq_id)
    if not db_faq:
        raise HTTPException(status_code=404, detail="FAQ not found")
    
    db_faq.is_published = not db_faq.is_published
    db.commit()
    db.refresh(db_faq)
    return db_faq
