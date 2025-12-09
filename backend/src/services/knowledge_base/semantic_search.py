
from sqlalchemy import text
from sqlalchemy.orm import Session
from . import embedder

def search_faq_semantic(query: str, db: Session, workspace_id: str):
    embedder = embedder.embedder_service
    query_embedding = embedder.embed_text(query)

    sql = text("""
        SELECT id, question, answer, category,
               (embedding <-> :embedding) AS distance
        FROM faq
        WHERE workspace_id = :workspace_id
        ORDER BY embedding <-> :embedding
        LIMIT 3;
    """)

    rows = db.execute(sql, {
        "embedding": query_embedding,
        "workspace_id": workspace_id
    }).fetchall()

    return [dict(row._mapping) for row in rows]
