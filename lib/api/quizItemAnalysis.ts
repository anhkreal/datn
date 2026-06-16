import { apiFetch } from "@/lib/api/http";

export interface QuizItemAnalysisOption {
  label: string;
  text: string;
  is_correct: boolean;
  selected_count: number;
  selected_rate: string | null;
}

export interface QuizItemAnalysisRow {
  question_id: number;
  text: string;
  difficulty: string;
  difficulty_label: string;
  points: string;
  attempt_count: number;
  correct_count: number;
  p_value: string | null;
  discrimination: string | null;
  quality_flag: "good" | "review" | "weak_discrimination";
  options: QuizItemAnalysisOption[];
}

export interface QuizItemAnalysisResponse {
  quiz: {
    id: number;
    title: string;
    finished_attempt_count: number;
  };
  items: QuizItemAnalysisRow[];
  summary: {
    question_count: number;
    needs_review_count: number;
  };
}

export function fetchQuizItemAnalysis(quizId: number): Promise<QuizItemAnalysisResponse> {
  return apiFetch(`/api/lecturer/question-bank/quizzes/${quizId}/item-analysis`);
}

export async function exportQuizItemAnalysisCsv(quizId: number): Promise<void> {
  const { getAccessToken, getRefreshToken, clearAuthSession } = await import("@/lib/auth/storage");
  const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "";

  async function download(retry: boolean): Promise<void> {
    const headers = new Headers();
    const accessToken = getAccessToken();
    if (accessToken) {
      headers.set("Authorization", `Bearer ${accessToken}`);
    }

    const response = await fetch(
      `${API_BASE}/api/lecturer/question-bank/quizzes/${quizId}/item-analysis/export`,
      { headers },
    );

    if (response.status === 401 && retry && getRefreshToken()) {
      const refreshResponse = await fetch(`${API_BASE}/api/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh: getRefreshToken() }),
      });
      if (refreshResponse.ok) {
        const data = (await refreshResponse.json()) as { access: string };
        localStorage.setItem("lms_access_token", data.access);
        document.cookie = `lms_access_token=${encodeURIComponent(data.access)}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
        return download(false);
      }
      clearAuthSession();
    }

    if (!response.ok) {
      throw new Error("Không thể xuất phân tích câu hỏi.");
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `item-analysis-quiz-${quizId}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  await download(true);
}
