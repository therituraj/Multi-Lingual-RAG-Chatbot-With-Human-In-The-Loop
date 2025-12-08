import api from "./../axios";

interface WorkspaceId {
  workspaceId: string;
}

interface Workspace {
  id: string;
  name: string;
  avatar: string;
  user_id: string;
}

interface WorkspaceCreate {
  name: string;
}

export const getWorkspaces = async (): Promise<Workspace[]> => {
  const res = await api.get("/workspaces");
  return res.data;
};

export const getSingleWorkspace = async (workspaceId: string): Promise<Workspace> => {
  const res = await api.get(`/workspaces/${workspaceId}`);
  return res.data;
};

export const createWorkspace = async (workspace: WorkspaceCreate): Promise<Workspace> => {
  const res = await api.post("/workspaces", workspace);
  return res.data;
};

export const deleteSingleWorkspace = async (workspaceId: string): Promise<void> => {
  const res = await api.delete(`/workspaces/${workspaceId}`);
  return res.data;
};