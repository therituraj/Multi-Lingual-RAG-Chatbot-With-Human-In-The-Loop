from fastapi import Depends, HTTPException
from sqlalchemy import update
from sqlalchemy.orm import Session

from models.workspaces_db_model import WorkspaceDB
from utils.auth import get_current_user
from utils.get_db import get_db


def get_owned_workspace(db: Session, workspace_id: str, user) -> WorkspaceDB:
    """Return the workspace, or 404 if it is missing or belongs to someone else."""
    workspace = (
        db.query(WorkspaceDB)
        .filter(WorkspaceDB.id == workspace_id, WorkspaceDB.user_id == user.id)
        .first()
    )
    if not workspace:
        raise HTTPException(status_code=404, detail="Workspace not found")
    return workspace


def owned_workspace(
    workspace_id: str,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
) -> WorkspaceDB:
    """Dependency form, for routes with a workspace_id path or query parameter."""
    return get_owned_workspace(db, workspace_id, current_user)


def mark_knowledge_changed(db: Session, workspace_id: str) -> None:
    """Invalidate cached answers. Takes effect when the caller commits."""
    db.execute(
        update(WorkspaceDB)
        .where(WorkspaceDB.id == workspace_id)
        .values(kb_version=WorkspaceDB.kb_version + 1)
    )
