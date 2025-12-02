from fastapi import APIRouter
from models.knowledge_base import Faqs
router = APIRouter()

@router.post("/faqs")
async def faqs(faq: Faqs):
    
    return {"response":"faqs created successfully"}

@router.put("/faqs")
async def faqs(faq: Faqs):
    return {"response":"faqs created successfully"}

@router.delete("/faqs")
async def faqs(faq: Faqs):
    return {"response":"faqs created successfully"}

@router.get("/faqs")
async def faqs():
    return {"response":"faqs created successfully"}

@router.post("/publish")
async def faqs(faq: Faqs):
    return {"response":"faqs created successfully"}