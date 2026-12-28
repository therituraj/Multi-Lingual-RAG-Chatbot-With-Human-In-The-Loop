"""Background indexing, notices, question counts and multilingual embeddings.

FAQ embeddings are cleared because vectors from the old English-only model
cannot be compared with the new ones. The worker rebuilds them when it starts.

Revision ID: 0002
Revises: 0001
"""
from alembic import op
from pgvector.sqlalchemy import Vector
import sqlalchemy as sa

revision = "0002"
down_revision = "0001"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "workspaces", sa.Column("kb_version", sa.Integer(), nullable=False, server_default="1")
    )

    op.drop_column("faqs", "embedding")
    op.add_column("faqs", sa.Column("embedding", Vector(1024), nullable=True))

    op.alter_column("knowledge_base", "file_url", existing_type=sa.Text(), nullable=True)
    for column in (
        sa.Column("file_path", sa.Text()),
        sa.Column("content", sa.Text()),
        sa.Column("source_type", sa.String(10), nullable=False, server_default="pdf"),
        sa.Column("status", sa.String(12), nullable=False, server_default="pending"),
        sa.Column("error", sa.Text()),
        sa.Column("chunk_count", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("is_notice", sa.Boolean(), nullable=False, server_default="false"),
        sa.Column("published_at", sa.DateTime()),
        sa.Column("expires_at", sa.DateTime()),
    ):
        op.add_column("knowledge_base", column)
    op.execute("UPDATE knowledge_base SET published_at = created_at")
    op.alter_column("knowledge_base", "published_at", nullable=False)

    op.create_table(
        "knowledge_chunks",
        sa.Column("id", sa.String(), primary_key=True),
        sa.Column(
            "source_id",
            sa.String(),
            sa.ForeignKey("knowledge_base.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column(
            "workspace_id",
            sa.String(),
            sa.ForeignKey("workspaces.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("position", sa.Integer(), nullable=False),
        sa.Column("content", sa.Text(), nullable=False),
        sa.Column("embedding", Vector(1024), nullable=False),
    )
    op.create_index("ix_knowledge_chunks_source_id", "knowledge_chunks", ["source_id"])
    op.create_index("ix_knowledge_chunks_workspace_id", "knowledge_chunks", ["workspace_id"])

    op.create_table(
        "question_stats",
        sa.Column(
            "workspace_id",
            sa.String(),
            sa.ForeignKey("workspaces.id", ondelete="CASCADE"),
            primary_key=True,
        ),
        sa.Column("question_key", sa.String(64), primary_key=True),
        sa.Column("question", sa.Text(), nullable=False),
        sa.Column("language", sa.String(8), nullable=False),
        sa.Column("ask_count", sa.Integer(), nullable=False),
        sa.Column("last_asked_at", sa.DateTime(), nullable=False),
    )

    op.add_column("chat_logs", sa.Column("question_key", sa.String(64)))
    op.add_column("chat_logs", sa.Column("language", sa.String(8)))
    op.add_column(
        "chat_logs",
        sa.Column("served_from_cache", sa.Boolean(), nullable=False, server_default="false"),
    )
    op.create_index("ix_chat_logs_question_key", "chat_logs", ["question_key"])


def downgrade() -> None:
    raise NotImplementedError("Old embeddings and required file URLs cannot be restored.")
