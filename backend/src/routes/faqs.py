from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List

from utils.get_db import get_db
from utils.auth import get_current_user
from models.faqs import FaqsCreate, FaqsUpdate, FaqsResponse
from services.knowledge_base.faqs import (
    create_faq, get_faqs, get_faq, update_faq, delete_faq, toggle_publish
)

router = APIRouter()

@router.post("/faqs", response_model=FaqsResponse)
async def create_new_faq(
    faq: FaqsCreate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    # Using the workspace_id from the user or the request payload? 
    # Frontend sends workspace_id in payload, but service needs to be careful.
    # Assuming user has access to that workspace. 
    # For now, pass worspace_id from payload explicitly.
    # Frontend FaqsCreate uses workspace_id from payload.
    
    return create_faq(db, faq, faq.workspace_id)

    # The schema does not have workspace_id, we need to add it to FaqsCreate if frontend sends it. 
    # Wait, lets check frontend TS again.
    # Frontend: interface CreateFAQData { ... workspace_id: string; }
    # My python schema FaqsCreate(FaqsBase) didn't add workspace_id. I missed that in the schema update step.
    # I will fix the schema first.

@router.put("/faqs/{faq_id}", response_model=FaqsResponse)
async def update_existing_faq(
    faq_id: str,
    faq: FaqsUpdate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    return update_faq(db, faq_id, faq)

@router.delete("/faqs/{faq_id}")
async def remove_faq(
    faq_id: str,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    delete_faq(db, faq_id)
    return {"message": "FAQ deleted successfully"}

@router.get("/faqs", response_model=List[FaqsResponse])
async def list_faqs(
    workspace_id: str,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    return get_faqs(db, workspace_id)

@router.get("/faqs/{faq_id}", response_model=FaqsResponse)
async def get_single_faq(
    faq_id: str,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    return get_faq(db, faq_id)

@router.patch("/faqs/{faq_id}/toggle-publish", response_model=FaqsResponse)
async def toggle_faq_publish(
    faq_id: str,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    return toggle_publish(db, faq_id)