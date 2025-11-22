from sqlmodel import SQLModel, Field
from datetime import datetime
from typing import Optional

class DocumentMetadata(SQLModel, table=True):
    __tablename__ = "documents"

    file_id: str = Field(primary_key=True)
    org_id: str
    file_name: str
    file_path: str

    upload_time: datetime = Field(default_factory=datetime.utcnow)
    status: str = Field(default="uploaded")
    total_pages: Optional[int] = None
    language: Optional[str] = None  
    uploaded_by: str | None = None

