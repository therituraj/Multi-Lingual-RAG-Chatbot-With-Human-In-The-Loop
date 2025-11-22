from sqlmodel import Session, select
from ..models.document_model import DocumentMetadata

def mark_document_processed(file_id: str, session: Session, total_pages: int | None = None, language: str | None = None):
    doc = session.exec(select(DocumentMetadata).where(DocumentMetadata.file_id == file_id)).first()

    if not doc:
        return False
    
    doc_status = "embedded"
    if total_pages is not None:
        doc.total_pages = total_pages

    if language is not None:
        doc.language = language

    session.add(doc)
    session.commit()
    session.refresh(doc)
    return True
