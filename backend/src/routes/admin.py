from fastapi import APIRouter, UploadFile, File, Depends
from backend.src.services.file_manager import FileManager, get_file_manager

router = APIRouter()

@router.post("/upload-pdf")
async def upload_pdf(org_id: str, file: UploadFile = File(...), file_manager: FileManager = Depends(get_file_manager)):
    return file_manager.save_file(org_id, file)