from sqlalchemy import Column, String, Integer, DateTime, ForeignKey, ARRAY, Text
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
    file_url = Column(Text, nullable=False)  # Cloudinary URL
    file_type = Column(String(100), nullable=False)  # MIME type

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