from datetime import datetime
from typing import Optional
from pydantic import BaseModel

class FaqsBase(BaseModel):
    question: str
    answer: str
    category: str
    is_published: bool = False

class FaqsCreate(FaqsBase):
    workspace_id: str

class FaqsUpdate(BaseModel):
    question: Optional[str] = None
    answer: Optional[str] = None
    category: Optional[str] = None
    is_published: Optional[bool] = None

class FaqsResponse(FaqsBase):
    id: str
    views: int
    created_at: datetime
    updated_at: datetime
    workspace_id: str

    class Config:
        from_attributes = True