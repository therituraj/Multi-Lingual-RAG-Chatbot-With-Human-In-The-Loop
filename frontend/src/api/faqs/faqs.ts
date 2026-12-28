import api from "./../axios";

interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
  isPublished: boolean;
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

// The API uses snake_case names, the pages use camelCase.
interface ApiFAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
  is_published: boolean;
  views: number;
  created_at: string;
  updated_at: string;
  workspace_id: string;
}

const fromApi = ({ is_published, created_at, updated_at, ...rest }: ApiFAQ): FAQ => ({
  ...rest,
  isPublished: is_published,
  createdAt: created_at,
  updatedAt: updated_at,
});

const toApi = <T extends { isPublished?: boolean }>({ isPublished, ...rest }: T) => ({
  ...rest,
  is_published: isPublished,
});

export const getFAQs = async (workspaceId: string): Promise<FAQ[]> => {
  const res = await api.get(`/faqs`, {
    params: { workspace_id: workspaceId }
  });
  return res.data.map(fromApi);
};

export const getSingleFAQ = async (faqId: string): Promise<FAQ> => {
  const res = await api.get(`/faqs/${faqId}`);
  return fromApi(res.data);
};

export const createFAQ = async (faq: CreateFAQData): Promise<FAQ> => {
  const res = await api.post("/faqs", toApi(faq));
  return fromApi(res.data);
};

export const updateFAQ = async ({ id, data }: { id: string; data: UpdateFAQData }): Promise<FAQ> => {
  const res = await api.put(`/faqs/${id}`, toApi(data));
  return fromApi(res.data);
};

export const deleteFAQ = async (faqId: string): Promise<void> => {
  const res = await api.delete(`/faqs/${faqId}`);
  return res.data;
};

export const toggleFAQPublish = async (faqId: string): Promise<FAQ> => {
  const res = await api.patch(`/faqs/${faqId}/toggle-publish`);
  return fromApi(res.data);
};