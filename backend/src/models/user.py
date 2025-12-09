from pydantic import BaseModel,EmailStr
from typing import Optional

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    have_accepted_terms: bool
    have_workspaces: bool = False

class UserLogin(BaseModel):
    email: EmailStr
    password: str
    remember_me: Optional[bool] = False

class UserPasswordReset(BaseModel):
    email: EmailStr

class User(BaseModel):
    id: str
    full_name: str
    email: EmailStr
    is_active: bool
    is_superuser: Optional[bool] = False

    
