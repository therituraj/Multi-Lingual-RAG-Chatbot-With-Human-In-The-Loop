"""
    all the auth realted code is going to be here
    example: 
        /api/v1/register
        /api/v1/login
        /api/v1/forgot-password
        /api/v1/contact
        /api/v1/newsletter
        /api/v1/new-password
"""

from sqlmodel import Session, select
from backend.src.models.user_model import User
from backend.src.utils.security import hash_password, verify_password, create_access_token, create_refresh_token
from fastapi import HTTPException,Response
from backend.src.utils.security import REFRESH_TOKEN_EXPIRE_DAYS
from backend.src.utils.security import (create_password_reset_token, verify_password_reset_token, hash_password)

class AuthService:
    def register(self, email: str, password: str, session: Session):
        existing = session.exec(select(User).where(User.email == email)).first()
        if existing:
            raise HTTPException(status_code=400, detail="Email already registered")
        
        user = User(email=email,hashed_password=hash_password(password))
        session.add(user)
        session.commit()
        session.refresh(user)
        return {"message": "User Registered Successfully.", "email": user.email}

    def login(self, email: str, password: str, session: Session, response:Response):
        user = session.exec(select(User).where(User.email == email)).first()
        if not user or not verify_password(password, user.hashed_password):
            raise HTTPException(status_code=401, detail="Invalid credentials")
        
        access_token = create_access_token(user.email)
        refresh_token = create_refresh_token(user.email)
        response.set_cookie(key="refresh_token",value=refresh_token, httponly=True, secure=False,samesite="lax",expires=REFRESH_TOKEN_EXPIRE_DAYS*24*3600)
        return {"access_token": access_token, "token_type": "bearer"}
    
    def forgot_password(self, email: str, session: Session):
        user = session.exec(select(User).where(User.email == email)).first()
        if not user:
            raise HTTPException(status_code=404, detail="Email not found")
        
        reset_token = create_password_reset_token(user.email)
        reset_link = f"http://localhost:3000/reset-password?token={reset_token}"
        return {"message": "Reset link sent to your email"}
        
        # for now simulate email
        print(f"\nPassword reset link:\n{reset_link}\n")

    def reset_password(self,token: str, new_password: str, session: Session):
        email = verify_password_reset_token(token)
        if not email:
            raise HTTPException(status_code=400, detail="Invalid or expired token")
        
        user = session.exec(select(User).where(User.email == email)).first()

        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        user.hashed_password = hash_password(new_password)
        session.add(user)
        session.commit()

        return {"message": "Password reser successful. Please log in."}