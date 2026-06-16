import { apiFetch } from "@/lib/api/http";

export type DocChatLanguage = "vi" | "en";
export type DocChatMode = "ask" | "summarize";

export type DocChatCitation = {
  snippet: string;
  page: number | null;
  score?: number;
};

export type DocChatResponse = {
  answer: string;
  citations: DocChatCitation[];
  out_of_scope: boolean;
  language: DocChatLanguage;
  mode: DocChatMode;
  item_id: number;
  material_title: string;
};

export async function sendStudentDocChat(
  enrollmentId: number,
  itemId: number,
  payload: {
    message?: string;
    language: DocChatLanguage;
    mode: DocChatMode;
  },
): Promise<DocChatResponse> {
  return apiFetch<DocChatResponse>(
    `/api/student/courses/${enrollmentId}/materials/${itemId}/ai/chat`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}
