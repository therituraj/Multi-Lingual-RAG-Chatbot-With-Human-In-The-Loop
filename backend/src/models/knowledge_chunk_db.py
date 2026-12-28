import uuid

from sqlalchemy import Column, ForeignKey, Integer, String, Text

from models.vector import EmbeddingVector
from utils.get_db import Base


class KnowledgeChunk(Base):
    """One searchable passage of a knowledge source."""

    __tablename__ = "knowledge_chunks"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    source_id = Column(
        String, ForeignKey("knowledge_base.id", ondelete="CASCADE"), nullable=False, index=True
    )
    workspace_id = Column(
        String, ForeignKey("workspaces.id", ondelete="CASCADE"), nullable=False, index=True
    )
    position = Column(Integer, nullable=False)
    content = Column(Text, nullable=False)
    embedding = Column(EmbeddingVector, nullable=False)
