from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from utils.get_db import get_db
from models.workspaces import WorkspaceCreate, WorkspaceOut
from services.workspaces.workspaces import create_workspace, get_user_workspaces, get_workspace_by_id, delete_workspace
from utils.auth import get_current_user  # your authentication dependency

router = APIRouter()

@router.post("/", response_model=WorkspaceOut)
def create_new_workspace(
    data: WorkspaceCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    return create_workspace(db, current_user.id, data)


@router.get("/", response_model=list[WorkspaceOut])
def list_my_workspaces(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    return get_user_workspaces(db, current_user.id)


@router.get("/{workspace_id}", response_model=WorkspaceOut)
def get_workspace(
    workspace_id: str,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    workspace = get_workspace_by_id(db, workspace_id)
    if not workspace or workspace.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Workspace not found")
    return workspace


@router.delete("/{workspace_id}")
def remove_workspace(
    workspace_id: str,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    workspace = get_workspace_by_id(db, workspace_id)
    if not workspace or workspace.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Workspace not found")

    delete_workspace(db, workspace_id)
    return {"message": "Workspace deleted"}
