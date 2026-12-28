from sqlalchemy import ARRAY, Boolean, Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid
from utils.get_db import Base


class KnowledgeBase(Base):
    __tablename__ = "knowledge_base"

    # Use string IDs to match other models (UserDB, WorkspaceDB) which use String PKs.
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    workspace_id = Column(String, ForeignKey("workspaces.id", ondelete="CASCADE"), nullable=False)

    # File information
    file_name = Column(String(255), nullable=False)
    file_size = Column(Integer, nullable=False)  # Size in bytes
    file_url = Column(Text, nullable=True)  # Web link, or Cloudinary URL for older uploads
    file_path = Column(Text, nullable=True)  # Uploaded PDF, relative to BASE_DOCS_DIR
    content = Column(Text, nullable=True)  # Text written directly by an admin
    file_type = Column(String(100), nullable=False)  # MIME type

    source_type = Column(String(10), nullable=False, default="pdf", server_default="pdf")  # pdf | url | text

    # Indexing state, maintained by the worker
    status = Column(String(12), nullable=False, default="pending", server_default="pending")  # pending | processing | ready | failed
    error = Column(Text, nullable=True)
    chunk_count = Column(Integer, nullable=False, default=0, server_default="0")

    # Notices get a strong newest-first boost; reference documents barely any.
    is_notice = Column(Boolean, nullable=False, default=False, server_default="false")
    published_at = Column(DateTime, nullable=False, default=datetime.utcnow)
    expires_at = Column(DateTime, nullable=True)

    # Metadata
    tags = Column(ARRAY(String), default=list)  # Tags for categorization

    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Relationships
    # Use the actual DB class name in the relationship string to avoid
    # import-order issues when SQLAlchemy resolves mapper names.
    workspace = relationship("WorkspaceDB", back_populates="knowledge_base_files")

    def __repr__(self):
        return f"<KnowledgeBase {self.file_name}>"