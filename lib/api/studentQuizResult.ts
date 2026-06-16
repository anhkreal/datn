import { apiFetch } from "@/lib/api/http";
import type { QuizAttemptResultResponse } from "@/lib/api/studentQuizResult.types";

export function fetchQuizAttemptResult(attemptId: number): Promise<QuizAttemptResultResponse> {
  return apiFetch<QuizAttemptResultResponse>(`/api/student/quiz-attempts/${attemptId}/result`);
}
