import api from "./../axios";

interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
  isPublished: boolean | string;
  views: number;
  createdAt: string;
  updatedAt: string;
  workspace_id: string;
}

interface CreateFAQData {
  question: string;
  answer: string;
  category: string;
  isPublished: boolean;
  workspace_id: string;
}

interface UpdateFAQData {
  question?: string;
  answer?: string;
  category?: string;
  isPublished?: boolean;
}

export const getFAQs = async (workspaceId: string): Promise<FAQ[]> => {
  const res = await api.get(`/faqs`, {
    params: { workspace_id: workspaceId }
  });
  return res.data;
};

export const getSingleFAQ = async (faqId: string): Promise<FAQ> => {
  const res = await api.get(`/faqs/${faqId}`);
  return res.data;
};

export const createFAQ = async (faq: CreateFAQData): Promise<FAQ> => {
  const res = await api.post("/faqs", faq);
  return res.data;
};

export const updateFAQ = async ({ id, data }: { id: string; data: UpdateFAQData }): Promise<FAQ> => {
  const res = await api.put(`/faqs/${id}`, data);
  return res.data;
};

export const deleteFAQ = async (faqId: string): Promise<void> => {
  const res = await api.delete(`/faqs/${faqId}`);
  return res.data;
};

export const toggleFAQPublish = async (faqId: string): Promise<FAQ> => {
  const res = await api.patch(`/faqs/${faqId}/toggle-publish`);
  return res.data;
};