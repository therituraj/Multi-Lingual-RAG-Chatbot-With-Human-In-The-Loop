from fastapi import APIRouter, Depends, HTTPException, status, Response
from sqlalchemy.orm import Session
from models.user import UserCreate, UserLogin, UserPasswordReset, User
from services.auth.auth import UserCRUD
from utils.auth import verify_password, create_access_token
from utils.get_db import get_db
from datetime import timedelta, datetime
from typing import List

router = APIRouter()

@router.post("/signup", status_code=status.HTTP_201_CREATED)
async def signup(user: UserCreate, db: Session = Depends(get_db)):
    """
    Handle User Sign Up with Fullname, Email and Password
    1. Validate User Credentials
    2. Check if user exists
    3. Create new user
    4. Return Success Response with Message
    """
    existing_user = UserCRUD.get_user_by_email(db, user.email)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    if not user.have_accepted_terms:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You must accept the terms and conditions"
        )
    
    try:
        print(user)
        db_user = UserCRUD.create_user(db, user)
        return {
            "message": "User created successfully",
            "user": {
                "id": db_user.id,
                "email": db_user.email,
                "full_name": db_user.full_name
            }
        }
    except Exception as e:
        print(user)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error creating user: {str(e)}"
        )

@router.post("/signin")
async def signin(user: UserLogin, response: Response, db: Session = Depends(get_db)):
    """
    Handle User Sign In via Email and Password
    1. Validate User Credentials
    2. Check if user exists
    3. Check if account is locked
    4. Verify password
    5. Generate JWT Token if credentials are valid
    6. Store JWT token in httponly cookie
    7. Return Success Response with User Details and Token
    """
    print(user)
    db_user = UserCRUD.get_user_by_email(db, user.email)
    if not db_user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
            headers={}
        )
    
    if UserCRUD.is_account_locked(db_user):
        time_remaining = (db_user.account_locked_until - datetime.utcnow()).total_seconds() / 60
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Account is locked due to too many failed login attempts. Try again in {int(time_remaining)} minutes."
        )
    
    if not db_user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive"
        )
    
    if not verify_password(user.password, db_user.hashed_password):
        UserCRUD.increment_failed_attempts(db, db_user)
        
        attempts_left = 3 - db_user.failed_login_attempts
        if attempts_left > 0:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail=f"Invalid email or password. {attempts_left} attempts remaining."
            )
        else:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Account locked for 1 hour due to too many failed login attempts."
            )
    
    UserCRUD.reset_failed_attempts(db, db_user)
    
    access_token = create_access_token(
        data={"sub": db_user.email, "user_id": db_user.id}
    )

    # if user requested to be remembered, set a long-lived cookie (30 days)
    cookie_max_age = 3600 * 24  # default 1 day
    try:
        if getattr(user, "remember_me", False):
            cookie_max_age = 30 * 24 * 60 * 60  # 30 days
    except Exception:
        cookie_max_age = 3600

    response.set_cookie(
        key="access_token",
        value=f"Bearer {access_token}",
        httponly=True,
        max_age=cookie_max_age,
        samesite="lax",
        secure=False  # Set to True in production with HTTPS
    )
    
    return {
        "message": "Login successful",
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": db_user.id,
            "email": db_user.email,
            "full_name": db_user.full_name,
            "is_active": db_user.is_active,
            "have_workspace": db_user.have_workspaces
        }
    }

@router.post("/forget_password")
async def forget_password(user: UserPasswordReset, db: Session = Depends(get_db)):
    """
    Handle Password Reset Request
    1. Check if user exists
    2. Generate password reset token
    3. Send reset email
    4. Return success message
    """
    db_user = UserCRUD.get_user_by_email(db, user.email)
    if not db_user:
        return {
            "message": "If an account with that email exists, a password reset link has been sent."
        }
    
    reset_token = create_access_token(
        data={"sub": db_user.email, "type": "password_reset"},
        expires_delta=timedelta(minutes=30)
    )
    
    return {
        "message": "If an account with that email exists, a password reset link has been sent.",
        "reset_token": reset_token  # Remove this in production
    }

@router.post("/logout")
async def logout(response: Response):
    """
    Handle User Logout
    1. Clear httponly cookie
    2. Return success message
    """
    response.delete_cookie(key="access_token")
    return {"message": "Logout successful"}



@router.get("/users", response_model=List[User])
async def get_users(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Get all users with pagination"""
    users = UserCRUD.get_all_users(db, skip=skip, limit=limit)
    return users

@router.get("/users/{user_id}", response_model=User)
async def get_user(user_id: str, db: Session = Depends(get_db)):
    """Get user by ID"""
    user = UserCRUD.get_user_by_id(db, user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    return user

@router.put("/users/{user_id}", response_model=User)
async def update_user(user_id: str, full_name: str = None, db: Session = Depends(get_db)):
    """Update user information"""
    update_data = {}
    if full_name:
        update_data["full_name"] = full_name
    
    user = UserCRUD.update_user(db, user_id, **update_data)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    return user

@router.delete("/users/{user_id}")
async def delete_user(user_id: str, db: Session = Depends(get_db)):
    """Delete a user"""
    success = UserCRUD.delete_user(db, user_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    return {"message": "User deleted successfully"}