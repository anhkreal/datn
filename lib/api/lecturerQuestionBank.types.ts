import type { LecturerChapterQuiz } from "@/lib/api/lecturerTeachingCourses.types";

export interface QuestionBankQuizSummary extends LecturerChapterQuiz {
  chapter_id: number;
  chapter_title: string;
  bank_question_count: number;
  exam_question_count: number;
}

export interface QuestionBankQuizSchedule extends QuestionBankQuizSummary {
  quiz_index: number;
  open_at: string | null;
  close_at: string | null;
  exam_date: string | null;
  exam_start_time: string | null;
  exam_end_time: string | null;
  exam_room: string | null;
  max_attempts: number;
  weight: string | null;
  grade_component_id: number | null;
}

export interface QuestionBankChapter {
  id: number;
  title: string;
  sort_order: number;
  max_questions: number;
  quiz: QuestionBankQuizSummary | null;
}

export interface QuestionBankTeachingCourseResponse {
  course: {
    id: number;
    title: string;
    subject_code: string;
    subject_name: string;
  };
  chapters: QuestionBankChapter[];
}

export interface QuestionBankSectionChapter {
  id: number;
  title: string;
  quiz: QuestionBankQuizSchedule;
}

export interface QuestionBankCourseSectionResponse {
  section: {
    id: number;
    code: string;
    class_name: string | null;
    subject_code: string;
    subject_name: string;
    semester_name: string;
  };
  chapters: QuestionBankSectionChapter[];
}

export interface QuestionBankOption {
  id?: number;
  label: string;
  text: string;
  is_correct: boolean;
  sort_order?: number;
}

export interface QuestionBankQuestionSummary {
  id: number;
  quiz_id: number;
  text: string;
  explanation: string | null;
  difficulty: string;
  difficulty_label: string;
  question_type: "single" | "multiple";
  question_type_label: string;
  points: string;
  sort_order: number;
  is_active: boolean;
  option_count: number;
  correct_labels: string[];
  preview: string;
}

export interface QuestionBankQuestionDetail extends QuestionBankQuestionSummary {
  options: QuestionBankOption[];
  tags: string[];
}

export interface QuestionBankQuestionListResponse {
  quiz: {
    id: number;
    title: string;
    chapter_id: number;
    chapter_title: string;
    bank_question_count: number;
    exam_question_count: number;
  };
  count: number;
  page: number;
  page_size: number;
  total_pages: number;
  results: QuestionBankQuestionSummary[];
}
