import { apiFetch } from "@/lib/api/http";
import type {
  QuestionBankCourseSectionResponse,
  QuestionBankQuestionDetail,
  QuestionBankQuestionListResponse,
  QuestionBankTeachingCourseResponse,
} from "@/lib/api/lecturerQuestionBank.types";

function buildQuery(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      search.set(key, String(value));
    }
  });
  const query = search.toString();
  return query ? `?${query}` : "";
}

export function fetchTeachingCourseQuestionBank(
  courseId: number,
): Promise<QuestionBankTeachingCourseResponse> {
  return apiFetch(`/api/lecturer/question-bank/teaching-courses/${courseId}`);
}

export function fetchCourseSectionQuestionBank(
  sectionId: number,
): Promise<QuestionBankCourseSectionResponse> {
  return apiFetch(`/api/lecturer/question-bank/course-sections/${sectionId}`);
}

export function fetchQuizQuestions(
  quizId: number,
  params: { q?: string; page?: number; page_size?: number } = {},
): Promise<QuestionBankQuestionListResponse> {
  return apiFetch(
    `/api/lecturer/question-bank/quizzes/${quizId}/questions${buildQuery(params)}`,
  );
}

export function fetchQuestionDetail(questionId: number): Promise<QuestionBankQuestionDetail> {
  return apiFetch(`/api/lecturer/question-bank/questions/${questionId}`);
}

export function updateQuestionDetail(
  questionId: number,
  payload: {
    text: string;
    explanation?: string | null;
    difficulty?: string;
    points?: string | number;
    is_active?: boolean;
    question_type?: "single" | "multiple";
    options?: Array<{
      label: string;
      text: string;
      is_correct: boolean;
      sort_order?: number;
    }>;
  },
): Promise<QuestionBankQuestionDetail> {
  return apiFetch(`/api/lecturer/question-bank/questions/${questionId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function deleteQuestionDetail(questionId: number): Promise<void> {
  return apiFetch(`/api/lecturer/question-bank/questions/${questionId}`, {
    method: "DELETE",
  });
}

export function updateChapterExamCount(
  courseId: number,
  chapterId: number,
  maxQuestions: number,
): Promise<{ chapter_id: number; max_questions: number; exam_question_count: number }> {
  return apiFetch(
    `/api/lecturer/question-bank/teaching-courses/${courseId}/chapters/${chapterId}/exam-count`,
    {
      method: "PATCH",
      body: JSON.stringify({ max_questions: maxQuestions }),
    },
  );
}

export function updateQuizSchedule(
  quizId: number,
  payload: {
    section_id?: number;
    status?: "open" | "locked";
    open_at?: string | null;
    close_at?: string | null;
    exam_date?: string | null;
    exam_start_time?: string | null;
    exam_end_time?: string | null;
    exam_room?: string | null;
    max_attempts?: number;
    weight?: string | number;
  },
): Promise<unknown> {
  return apiFetch(`/api/lecturer/question-bank/quizzes/${quizId}/schedule`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}
