import { isAxiosError } from "axios";
import api from "./../axios";

export type SourceType = "pdf" | "url" | "text";
export type SourceStatus = "pending" | "processing" | "ready" | "failed";

export interface Source {
  id: string;
  title: string;
  source_type: SourceType;
  url: string | null;
  file_size: number;
  status: SourceStatus;
  error: string | null;
  chunk_count: number;
  is_notice: boolean;
  published_at: string;
  expires_at: string | null;
  created_at: string;
}

export interface SourceOptions {
  is_notice: boolean;
  published_at?: string;
  expires_at?: string;
}

export interface InboxQuestion {
  log_id: string;
  question: string;
  language: string | null;
  reason: string | null;
  times_asked: number;
  last_asked_at: string;
  answer: string | null;
}

export interface RepeatedQuestion {
  question: string;
  language: string;
  times_asked: number;
  served_from_cache: number;
  sent_to_human: number;
  last_asked_at: string;
}

export interface Overview {
  total_messages: number;
  conversations: number;
  answered_by_bot_percent: number | null;
  from_cache_percent: number | null;
  average_response_ms: number | null;
  response_time_by_day: { date: string; average_ms: number | null }[];
  languages: { name: string; percent: number }[];
  waiting_count: number;
  waiting: InboxQuestion[];
  top_questions: RepeatedQuestion[];
  recent_sources: Source[];
  widgets: { id: string; name: string; is_active: boolean; messages: number }[];
}

const base = (workspaceId: string) => `/admin/workspaces/${workspaceId}`;

export const getOverview = async (workspaceId: string): Promise<Overview> =>
  (await api.get(`${base(workspaceId)}/overview`)).data;

export const getRepeatedQuestions = async (workspaceId: string): Promise<RepeatedQuestion[]> =>
  (await api.get(`${base(workspaceId)}/questions`)).data;

export const getSources = async (workspaceId: string): Promise<Source[]> =>
  (await api.get(`${base(workspaceId)}/sources`)).data;

export const addPdf = async (workspaceId: string, file: File, options: SourceOptions): Promise<Source> => {
  const form = new FormData();
  form.append("file", file);
  form.append("is_notice", String(options.is_notice));
  if (options.published_at) form.append("published_at", options.published_at);
  if (options.expires_at) form.append("expires_at", options.expires_at);
  return (await api.post(`${base(workspaceId)}/sources/pdf`, form)).data;
};

export const addLink = async (workspaceId: string, url: string, options: SourceOptions): Promise<Source> =>
  (await api.post(`${base(workspaceId)}/sources/url`, { url, ...options })).data;

export const addText = async (
  workspaceId: string,
  title: string,
  content: string,
  options: SourceOptions
): Promise<Source> => (await api.post(`${base(workspaceId)}/sources/text`, { title, content, ...options })).data;

export const reindexSource = async (workspaceId: string, sourceId: string): Promise<Source> =>
  (await api.post(`${base(workspaceId)}/sources/${sourceId}/reindex`)).data;

export const updateSource = async (
  workspaceId: string,
  sourceId: string,
  changes: { is_notice?: boolean; expires_at?: string | null }
): Promise<Source> => (await api.patch(`${base(workspaceId)}/sources/${sourceId}`, changes)).data;

export const deleteSource = async (workspaceId: string, sourceId: string): Promise<void> => {
  await api.delete(`${base(workspaceId)}/sources/${sourceId}`);
};

export const downloadSource = async (workspaceId: string, source: Source): Promise<void> => {
  const response = await api.get(`${base(workspaceId)}/sources/${source.id}/file`, { responseType: "blob" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(response.data);
  link.download = source.title;
  link.click();
  URL.revokeObjectURL(link.href);
};

export const getInbox = async (workspaceId: string, status: "pending" | "answered"): Promise<InboxQuestion[]> =>
  (await api.get(`${base(workspaceId)}/inbox`, { params: { status } })).data;

export const replyToQuestion = async (
  workspaceId: string,
  logId: string,
  reply: { answer: string; add_to_knowledge: boolean }
): Promise<{ answered: number; faq_id: string | null }> =>
  (await api.post(`${base(workspaceId)}/inbox/${logId}/reply`, reply)).data;

/** The API returns UTC times without a zone; without the "Z" browsers read them as local. */
export const parseUtc = (value: string): Date => new Date(value.endsWith("Z") ? value : `${value}Z`);

export const errorMessage = (error: unknown): string => {
  if (isAxiosError(error)) {
    const detail = error.response?.data?.detail;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail) && detail[0]?.msg) return detail[0].msg.replace(/^Value error, /, "");
    if (!error.response) return "Can't reach the server. Check that the backend is running.";
  }
  return "Something went wrong. Please try again.";
};
