from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

# cloudinary is an optional dependency in some dev setups. Import safely
# and provide a lightweight no-op fallback so the module can be imported
# (for tests or local dev) even if the package isn't installed.
try:
    import cloudinary
    import cloudinary.uploader
    import cloudinary.api
except Exception:  # pragma: no cover - fallback for dev environments
    class _DummyUploader:
        @staticmethod
        def destroy(*args, **kwargs):
            print("cloudinary not installed: destroy called", args, kwargs)
            return {"result": "not_found"}

    class _DummyCloudinary:
        uploader = _DummyUploader()
        api = type("api", (), {})()

    cloudinary = _DummyCloudinary()
from datetime import datetime
import hashlib
import os
from pydantic import BaseModel

from utils import get_db
from . import KnowledgeBase, User, Workspace
from utils.auth import get_current_user
from utils.workspace_access import mark_knowledge_changed

router = APIRouter()

# Configure Cloudinary (load from environment variables)
cloudinary.config(
    cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
    api_key=os.getenv("CLOUDINARY_API_KEY"),
    api_secret=os.getenv("CLOUDINARY_API_SECRET")
)

# Pydantic schemas
class CloudinarySignatureResponse(BaseModel):
    timestamp: str
    signature: str
    api_key: str
    cloud_name: str
    folder: str

class KnowledgeBaseFileCreate(BaseModel):
    file_name: str
    file_size: int
    file_url: str
    file_type: str
    tags: List[str] = []

class KnowledgeBaseFileUpdate(BaseModel):
    tags: List[str]

class KnowledgeBaseFileResponse(BaseModel):
    id: str
    workspace_id: str
    file_name: str
    file_size: int
    file_url: str | None
    file_type: str
    tags: List[str]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# Generate Cloudinary signature
@router.get("/workspaces/{workspace_id}/knowledge-base/signature", response_model=CloudinarySignatureResponse)
async def get_cloudinary_signature(
    workspace_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Generate a signed upload signature for Cloudinary"""
    
    # Verify user has access to workspace
    workspace = db.query(Workspace).filter(
        Workspace.id == workspace_id,
        Workspace.user_id == current_user.id
    ).first()
    
    if not workspace:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workspace not found or access denied"
        )
    
    # Generate timestamp
    timestamp = str(int(datetime.now().timestamp()))
    
    # Create folder path
    folder = f"knowledge-base/{workspace_id}"
    
    # Generate signature
    params_to_sign = {
        "timestamp": timestamp,
        "folder": folder
    }
    
    # Create signature string
    signature_string = "&".join([f"{k}={v}" for k, v in sorted(params_to_sign.items())])
    signature_string += os.getenv("CLOUDINARY_API_SECRET")
    
    # Generate signature hash
    signature = hashlib.sha256(signature_string.encode()).hexdigest()
    
    return CloudinarySignatureResponse(
        timestamp=timestamp,
        signature=signature,
        api_key=os.getenv("CLOUDINARY_API_KEY"),
        cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
        folder=folder
    )


# Get all knowledge base files
@router.get("/workspaces/{workspace_id}/knowledge-base", response_model=List[KnowledgeBaseFileResponse])
async def get_knowledge_base_files(
    workspace_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all knowledge base files for a workspace"""
    
    # Verify user has access to workspace
    workspace = db.query(Workspace).filter(
        Workspace.id == workspace_id,
        Workspace.user_id == current_user.id
    ).first()
    
    if not workspace:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workspace not found or access denied"
        )
    
    files = db.query(KnowledgeBase).filter(
        KnowledgeBase.workspace_id == workspace_id
    ).order_by(KnowledgeBase.created_at.desc()).all()
    
    return files


# Get single knowledge base file
@router.get("/workspaces/{workspace_id}/knowledge-base/{file_id}", response_model=KnowledgeBaseFileResponse)
async def get_knowledge_base_file(
    workspace_id: str,
    file_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get a single knowledge base file"""
    
    # Verify user has access to workspace
    workspace = db.query(Workspace).filter(
        Workspace.id == workspace_id,
        Workspace.user_id == current_user.id
    ).first()
    
    if not workspace:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workspace not found or access denied"
        )
    
    file = db.query(KnowledgeBase).filter(
        KnowledgeBase.id == file_id,
        KnowledgeBase.workspace_id == workspace_id
    ).first()
    
    if not file:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="File not found"
        )
    
    return file


# Create knowledge base file record (after Cloudinary upload)
@router.post("/workspaces/{workspace_id}/knowledge-base", response_model=KnowledgeBaseFileResponse)
async def create_knowledge_base_file(
    workspace_id: str,
    file_data: KnowledgeBaseFileCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a knowledge base file record after uploading to Cloudinary"""
    
    # Verify user has access to workspace
    workspace = db.query(Workspace).filter(
        Workspace.id == workspace_id,
        Workspace.user_id == current_user.id
    ).first()
    
    if not workspace:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workspace not found or access denied"
        )
    
    # Validate file type
    if file_data.file_type != "application/pdf":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only PDF files are allowed"
        )
    
    # Validate file size (10MB)
    if file_data.file_size > 10 * 1024 * 1024:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File size exceeds 10MB limit"
        )
    
    # Create database record
    db_file = KnowledgeBase(
        workspace_id=workspace_id,
        file_name=file_data.file_name,
        file_size=file_data.file_size,
        file_url=file_data.file_url,
        file_type=file_data.file_type,
        tags=file_data.tags
    )
    
    db.add(db_file)
    db.commit()
    # Imported here because tasks imports the models package
    from tasks import enqueue, index_source
    enqueue(index_source, db_file.id)
    db.refresh(db_file)
    
    return db_file


# Delete knowledge base file
@router.delete("/workspaces/{workspace_id}/knowledge-base/{file_id}")
async def delete_knowledge_base_file(
    workspace_id: str,
    file_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Delete a knowledge base file from database and Cloudinary"""
    
    # Verify user has access to workspace
    workspace = db.query(Workspace).filter(
        Workspace.id == workspace_id,
        Workspace.user_id == current_user.id
    ).first()
    
    if not workspace:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workspace not found or access denied"
        )
    
    # Get file
    file = db.query(KnowledgeBase).filter(
        KnowledgeBase.id == file_id,
        KnowledgeBase.workspace_id == workspace_id
    ).first()
    
    if not file:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="File not found"
        )
    
    # Extract public_id from Cloudinary URL
    try:
        # URL format: https://res.cloudinary.com/cloud_name/image/upload/v123456789/folder/file.pdf
        url_parts = file.file_url.split("/")
        # Get everything after 'upload/' for public_id
        upload_index = url_parts.index("upload")
        public_id_parts = url_parts[upload_index + 2:]  # Skip version number
        public_id = "/".join(public_id_parts).rsplit(".", 1)[0]  # Remove extension
        
        # Delete from Cloudinary
        cloudinary.uploader.destroy(public_id, resource_type="raw")
    except Exception as e:
        print(f"Error deleting from Cloudinary: {e}")
        # Continue even if Cloudinary deletion fails
    
    # Delete from database
    mark_knowledge_changed(db, workspace_id)
    db.delete(file)
    db.commit()
    
    return {"message": "File deleted successfully"}


# Update file tags
@router.patch("/workspaces/{workspace_id}/knowledge-base/{file_id}/tags", response_model=KnowledgeBaseFileResponse)
async def update_knowledge_base_file_tags(
    workspace_id: str,
    file_id: str,
    tags_data: KnowledgeBaseFileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update tags for a knowledge base file"""
    
    # Verify user has access to workspace
    workspace = db.query(Workspace).filter(
        Workspace.id == workspace_id,
        Workspace.user_id == current_user.id
    ).first()
    
    if not workspace:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workspace not found or access denied"
        )
    
    # Get file
    file = db.query(KnowledgeBase).filter(
        KnowledgeBase.id == file_id,
        KnowledgeBase.workspace_id == workspace_id
    ).first()
    
    if not file:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="File not found"
        )
    
    # Update tags
    file.tags = tags_data.tags
    file.updated_at = datetime.utcnow()
    
    db.commit()
    db.refresh(file)
    
    return file