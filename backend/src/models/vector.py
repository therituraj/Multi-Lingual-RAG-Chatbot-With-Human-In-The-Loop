from pgvector.sqlalchemy import Vector

# Must match the output size of EMBEDDING_MODEL (bge-m3 returns 1024 numbers).
EMBEDDING_DIM = 1024
EmbeddingVector = Vector(EMBEDDING_DIM)
