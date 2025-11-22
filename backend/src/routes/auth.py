from fastapi import APIRouter, Depends, Response, Cookie,HTTPException
from sqlmodel import Session
from ..services.db_conn.db_conn import get_session
from ..services.auth.auth_service import AuthService
from ..schemas.auth_schemas import RegisterRequest, LoginRequest, ForgotPasswordRequest, ResetPasswordRequest
from jose import jwt
from ..utils.security import create_access_token, SECRET_KEY, ALGORITHM
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

auth_scheme = HTTPBearer()

router = APIRouter(prefix="/api/v1", tags=["Auth"])

auth_service = AuthService()

@router.post("/register")
def register(req: RegisterRequest, session: Session = Depends(get_session)):
    return auth_service.register(req.email, req.password, session)

@router.post("/login")
def login(req: LoginRequest,response: Response,session: Session = Depends(get_session)):
    return auth_service.login(req.email, req.password, session=session, response=response)

@router.post("/refresh")
def refresh_token(refresh_token: str = Cookie(None)):
    if not refresh_token:
        raise HTTPException(status_code=401, detail="No refresh token in cookies")
    
    try:
        payload = jwt.decode(refresh_token, SECRET_KEY, algorithms=[ALGORITHM])
        email = payload.get("sub")
    
    except:
        raise HTTPException(status_code=401, detail="Invalid or expired refresh token")
    
    new_access_token = create_access_token(email)
    return {"access_token": new_access_token, "token_type": "bearer"}

@router.post("/forgot-password")
def forgot_password(req: ForgotPasswordRequest, session: Session = Depends(get_session)):
    return auth_service.forgot_password(req.email, session)

@router.post("/new-password")
def reset_password(req: ResetPasswordRequest, session: Session = Depends(get_session)):
    return auth_service.reset_password(req.token, req.new_password, session)
