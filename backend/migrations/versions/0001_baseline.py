"""Tables that existed before Alembic was introduced.

Databases created earlier by create_all() already have these tables, so each
one is only created when it is missing.

Revision ID: 0001
Revises:
"""
from alembic import op
from pgvector.sqlalchemy import Vector
import sqlalchemy as sa

revision = "0001"
down_revision = None
branch_labels = None
depends_on = None


def _timestamps(nullable: bool = True):
    return [
        sa.Column("created_at", sa.DateTime(), nullable=nullable),
        sa.Column("updated_at", sa.DateTime(), nullable=nullable),
    ]


def upgrade() -> None:
    op.execute("CREATE EXTENSION IF NOT EXISTS vector")
    existing = set(sa.inspect(op.get_bind()).get_table_names())

    if "users" not in existing:
        op.create_table(
            "users",
            sa.Column("id", sa.String(), primary_key=True),
            sa.Column("full_name", sa.String(), nullable=False),
            sa.Column("email", sa.String(), nullable=False),
            sa.Column("hashed_password", sa.String(), nullable=False),
            sa.Column("is_active", sa.Boolean()),
            sa.Column("is_superuser", sa.Boolean()),
            sa.Column("have_accepted_terms", sa.Boolean()),
            sa.Column("have_workspaces", sa.Boolean()),
            sa.Column("failed_login_attempts", sa.Integer()),
            sa.Column("account_locked_until", sa.DateTime()),
            *_timestamps(),
        )
        op.create_index("ix_users_email", "users", ["email"], unique=True)

    if "workspaces" not in existing:
        op.create_table(
            "workspaces",
            sa.Column("id", sa.String(), primary_key=True),
            sa.Column("name", sa.String(), nullable=False),
            sa.Column("avatar", sa.String()),
            sa.Column("user_id", sa.String(), sa.ForeignKey("users.id"), nullable=False),
            *_timestamps(),
        )

    if "faqs" not in existing:
        op.create_table(
            "faqs",
            sa.Column("id", sa.String(), primary_key=True),
            sa.Column("question", sa.String(), nullable=False),
            sa.Column("answer", sa.String(), nullable=False),
            sa.Column("category", sa.String(), nullable=False),
            sa.Column("is_published", sa.Boolean()),
            sa.Column("views", sa.Integer()),
            *_timestamps(),
            sa.Column("embedding", Vector(768), nullable=False),
            sa.Column("workspace_id", sa.String(), sa.ForeignKey("workspaces.id"), nullable=False),
        )

    if "knowledge_base" not in existing:
        op.create_table(
            "knowledge_base",
            sa.Column("id", sa.String(), primary_key=True),
            sa.Column(
                "workspace_id",
                sa.String(),
                sa.ForeignKey("workspaces.id", ondelete="CASCADE"),
                nullable=False,
            ),
            sa.Column("file_name", sa.String(255), nullable=False),
            sa.Column("file_size", sa.Integer(), nullable=False),
            sa.Column("file_url", sa.Text(), nullable=False),
            sa.Column("file_type", sa.String(100), nullable=False),
            sa.Column("tags", sa.ARRAY(sa.String())),
            *_timestamps(nullable=False),
        )

    if "chat_logs" not in existing:
        op.create_table(
            "chat_logs",
            sa.Column("id", sa.String(), primary_key=True),
            sa.Column("session_id", sa.String(), nullable=False),
            sa.Column("workspace_id", sa.String(), nullable=False),
            sa.Column("user_message", sa.Text(), nullable=False),
            sa.Column("bot_response", sa.Text()),
            sa.Column("retrieved_faqs", sa.JSON()),
            sa.Column("similarity_score", sa.Float()),
            sa.Column("passed_guardrails", sa.Boolean()),
            sa.Column("guardrail_flags", sa.JSON()),
            sa.Column("escalated_to_human", sa.Boolean()),
            sa.Column("escalation_reason", sa.String()),
            sa.Column("human_agent_id", sa.String()),
            sa.Column("resolved_by_human", sa.Boolean()),
            sa.Column("human_response", sa.Text()),
            sa.Column("response_time_ms", sa.Float()),
            sa.Column("model_used", sa.String()),
            sa.Column("error_message", sa.Text()),
            *_timestamps(),
        )
        for column in ("session_id", "workspace_id", "created_at"):
            op.create_index(f"ix_chat_logs_{column}", "chat_logs", [column])

    if "chatbot_widgets" not in existing:
        op.create_table(
            "chatbot_widgets",
            sa.Column("id", sa.String(), primary_key=True),
            sa.Column("workspace_id", sa.String(), sa.ForeignKey("workspaces.id"), nullable=False),
            sa.Column("api_key", sa.String(), nullable=False),
            sa.Column("widget_name", sa.String(), nullable=False),
            sa.Column("ui_config", sa.JSON(), nullable=False),
            sa.Column("is_active", sa.Boolean()),
            sa.Column("allowed_domains", sa.JSON()),
            sa.Column("rate_limit_per_session", sa.String()),
            sa.Column("total_conversations", sa.String()),
            sa.Column("total_messages", sa.String()),
            *_timestamps(),
        )
        op.create_index("ix_chatbot_widgets_api_key", "chatbot_widgets", ["api_key"], unique=True)


def downgrade() -> None:
    raise NotImplementedError("The baseline may describe tables Alembic did not create.")
