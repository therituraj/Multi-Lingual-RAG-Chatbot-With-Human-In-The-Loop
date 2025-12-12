import api from "./../axios";

export interface KnowledgeBaseFile {
  id: string;
  workspace_id: string;
  file_name: string;
  file_size: number;
  file_url: string;
  file_type: string;
  tags: string[];
  created_at: string;
  updated_at: string;
}

export interface KnowledgeBaseFileCreate {
  file_name: string;
  file_size: number;
  file_url: string;
  file_type: string;
  tags: string[];
}

export interface CloudinarySignature {
  timestamp: string;
  signature: string;
  api_key: string;
  cloud_name: string;
  folder: string;
}

// Get Cloudinary signature for secure upload
export const getCloudinarySignature = async (workspaceId: string): Promise<CloudinarySignature> => {
  const res = await api.get(`/workspaces/${workspaceId}/knowledge-base/signature`);
  return res.data;
};

// Get all knowledge base files for a workspace
export const getKnowledgeBaseFiles = async (workspaceId: string): Promise<KnowledgeBaseFile[]> => {
  const res = await api.get(`/workspaces/${workspaceId}/knowledge-base`);
  return res.data;
};

// Get single knowledge base file
export const getSingleKnowledgeBaseFile = async (
  workspaceId: string, 
  fileId: string
): Promise<KnowledgeBaseFile> => {
  const res = await api.get(`/workspaces/${workspaceId}/knowledge-base/${fileId}`);
  return res.data;
};

// Upload knowledge base file (save metadata to database after Cloudinary upload)
export const uploadKnowledgeBaseFile = async (
  workspaceId: string,
  fileData: KnowledgeBaseFileCreate
): Promise<KnowledgeBaseFile> => {
  const res = await api.post(`/workspaces/${workspaceId}/knowledge-base`, fileData);
  return res.data;
};

// Delete knowledge base file
export const deleteKnowledgeBaseFile = async (
  workspaceId: string,
  fileId: string
): Promise<void> => {
  const res = await api.delete(`/workspaces/${workspaceId}/knowledge-base/${fileId}`);
  return res.data;
};

// Update knowledge base file tags
export const updateKnowledgeBaseFileTags = async (
  workspaceId: string,
  fileId: string,
  tags: string[]
): Promise<KnowledgeBaseFile> => {
  const res = await api.patch(`/workspaces/${workspaceId}/knowledge-base/${fileId}/tags`, { tags });
  return res.data;
};