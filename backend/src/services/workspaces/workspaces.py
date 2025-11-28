from sqlalchemy.orm import Session
from models.workspaces_db_model import WorkspaceDB
from models.workspaces import WorkspaceCreate
import uuid

def create_workspace(db: Session, user_id: str, data: WorkspaceCreate):
    workspace = WorkspaceDB(
        id=str(uuid.uuid4()),
        name=data.name,
        avatar=(data.name[:2].upper()),
        user_id=user_id
    )
    db.add(workspace)
    db.commit()
    db.refresh(workspace)
    return workspace


def get_user_workspaces(db: Session, user_id: str):
    return db.query(WorkspaceDB).filter(WorkspaceDB.user_id == user_id).all()


def get_workspace_by_id(db: Session, workspace_id: str):
    return db.query(WorkspaceDB).filter(WorkspaceDB.id == workspace_id).first()


def delete_workspace(db: Session, workspace_id: str):
    workspace = get_workspace_by_id(db, workspace_id)
    if workspace:
        db.delete(workspace)
        db.commit()
    return workspace
