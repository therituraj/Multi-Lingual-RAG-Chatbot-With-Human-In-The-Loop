from pydantic import BaseModel
from typing import Optional

class WorkspaceBase(BaseModel):
    name: str
    avatar: Optional[str] = None

class WorkspaceCreate(WorkspaceBase):
    pass

class WorkspaceOut(WorkspaceBase):
    id: str
    user_id: str

    class Config:
        orm_mode = True
