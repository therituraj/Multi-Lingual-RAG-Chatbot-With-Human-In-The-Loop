import os
import shutil
from uuid import uuid4
from fastapi import UploadFile, HTTPException
from datetime import datetime
from backend.src.config import get_settings

class FileManager:
    def __init__(self):
        self.base_dir = get_settings().BASE_DOCS_DIR # comes from .env

    def get_org_dir(self, org_id: str) -> str:
        """
        Returns the storage folder for a specific org.
        Supports local filesystem and future cloud paths.
        """
        return os.path.join(self.base_dir, org_id)

    def save_file(self, org_id: str, file: UploadFile):
        if not file.filename.lower().endswith(".pdf"):
            raise HTTPException(status_code=400, detail="Only PDF files allowed")
        
        file_id = str(uuid4())
        file_name = f"{file_id}_{file.filename}"

        # create directory for each organization dynamically
        org_dir = self.get_org_dir(org_id)
        os.makedirs(org_dir, exist_ok=True)
        file_path = os.path.join(org_dir,file_name)

        try:
            with open(file_path, "wb") as buffer:
                shutil.copyfileobj(file.file, buffer)
        
        except Exception:
            raise HTTPException(status_code=500, detail="File saving failed")
        
        return {
            "message" : "File Uploaded Successfully.",
            "file_id" : file_id,
            "file_name" : file_name,
            "file_path" : file_path,
            "org_id" : org_id,
            "uploaded_at" : datetime.utcnow().isoformat(),
            "status" : "uploaded"
        }
    
def get_file_manager():
        return FileManager()
