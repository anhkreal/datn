import { apiFetch } from "@/lib/api/http";
import type {
  ProctoringViolationResponse,
  QuizAnswerSaveResponse,
  QuizAttemptDetailResponse,
  QuizAttemptSubmitResponse,
  QuizAttemptSummary,
  QuizPrepResponse,
  ViolationType,
} from "@/lib/api/studentQuizAttempt.types";

export function fetchQuizPrep(
  quizId: number,
  enrollmentId: number,
): Promise<QuizPrepResponse> {
  return apiFetch<QuizPrepResponse>(
    `/api/student/quizzes/${quizId}/prep?enrollment_id=${enrollmentId}`,
  );
}

export function startQuizAttempt(
  quizId: number,
  enrollmentId: number,
): Promise<QuizAttemptSummary> {
  return apiFetch<QuizAttemptSummary>(`/api/student/quizzes/${quizId}/attempts`, {
    method: "POST",
    body: JSON.stringify({
      enrollment_id: enrollmentId,
      confirm_rules: true,
    }),
  });
}

export function fetchQuizAttempt(attemptId: number): Promise<QuizAttemptDetailResponse> {
  return apiFetch<QuizAttemptDetailResponse>(`/api/student/quiz-attempts/${attemptId}`);
}

export function fetchQuizAttemptTimer(attemptId: number): Promise<QuizAttemptDetailResponse["timer"]> {
  return apiFetch<QuizAttemptDetailResponse["timer"]>(
    `/api/student/quiz-attempts/${attemptId}/timer`,
  );
}

export function saveQuizAnswer(
  attemptId: number,
  questionId: number,
  payload: {
    selected_option_id?: number | null;
    selected_option_ids?: number[];
    is_marked_for_review?: boolean;
    clear_answer?: boolean;
  },
): Promise<QuizAnswerSaveResponse> {
  return apiFetch<QuizAnswerSaveResponse>(
    `/api/student/quiz-attempts/${attemptId}/answers/${questionId}`,
    {
      method: "PUT",
      body: JSON.stringify(payload),
    },
  );
}

export function submitQuizAttempt(
  attemptId: number,
  submitType: "manual" | "auto" = "manual",
): Promise<QuizAttemptSubmitResponse> {
  return apiFetch<QuizAttemptSubmitResponse>(
    `/api/student/quiz-attempts/${attemptId}/submit`,
    {
      method: "POST",
      body: JSON.stringify({ submit_type: submitType }),
    },
  );
}

export function logProctoringViolation(
  attemptId: number,
  payload: {
    violation_type: ViolationType;
    description?: string;
    metadata?: Record<string, unknown>;
  },
): Promise<ProctoringViolationResponse> {
  return apiFetch<ProctoringViolationResponse>(
    `/api/student/quiz-attempts/${attemptId}/violations`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export function acknowledgeProctoringViolation(
  attemptId: number,
  violationId: number,
): Promise<{ violation_id: number; acknowledged_at: string; created: boolean }> {
  return apiFetch(
    `/api/student/quiz-attempts/${attemptId}/violations/${violationId}/acknowledge`,
    { method: "POST", body: JSON.stringify({}) },
  );
}

export function reportQuizQuestion(
  attemptId: number,
  questionId: number,
  reason: string,
): Promise<{ id: number; question_id: number; reason: string; created_at: string }> {
  return apiFetch(`/api/student/quiz-attempts/${attemptId}/question-reports`, {
    method: "POST",
    body: JSON.stringify({ question_id: questionId, reason }),
  });
}
