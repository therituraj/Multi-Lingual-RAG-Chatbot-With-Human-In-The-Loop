from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List

from utils.get_db import get_db
from utils.auth import get_current_user
from utils.workspace_access import get_owned_workspace
from models.faqs import FaqsCreate, FaqsUpdate, FaqsResponse
from services.knowledge_base.faqs import (
    create_faq, get_faqs, get_owned_faq, update_faq, delete_faq, toggle_publish
)

router = APIRouter()

@router.post("/faqs", response_model=FaqsResponse)
async def create_new_faq(
    faq: FaqsCreate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    get_owned_workspace(db, faq.workspace_id, current_user)
    return create_faq(db, faq, faq.workspace_id)

@router.put("/faqs/{faq_id}", response_model=FaqsResponse)
async def update_existing_faq(
    faq_id: str,
    faq: FaqsUpdate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    get_owned_faq(db, faq_id, current_user)
    return update_faq(db, faq_id, faq)

@router.delete("/faqs/{faq_id}")
async def remove_faq(
    faq_id: str,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    get_owned_faq(db, faq_id, current_user)
    delete_faq(db, faq_id)
    return {"message": "FAQ deleted successfully"}

@router.get("/faqs", response_model=List[FaqsResponse])
async def list_faqs(
    workspace_id: str,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    get_owned_workspace(db, workspace_id, current_user)
    return get_faqs(db, workspace_id)

@router.get("/faqs/{faq_id}", response_model=FaqsResponse)
async def get_single_faq(
    faq_id: str,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    return get_owned_faq(db, faq_id, current_user)

@router.patch("/faqs/{faq_id}/toggle-publish", response_model=FaqsResponse)
async def toggle_faq_publish(
    faq_id: str,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    get_owned_faq(db, faq_id, current_user)
    return toggle_publish(db, faq_id)
