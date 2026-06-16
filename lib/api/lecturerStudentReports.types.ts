export type StudentReportType = "lecture_error" | "quiz_error" | "feedback";
export type StudentReportStatus = "pending" | "resolved";

export interface StudentReportSection {
  id: number;
  code: string;
  class_name: string | null;
  subject_code: string;
  subject_name: string;
}

export interface StudentReportChapterItem {
  id: number;
  title: string;
  chapter_title: string | null;
}

export interface StudentReportQuiz {
  id: number;
  title: string;
  chapter_title: string | null;
}

export interface StudentReportRow {
  id: number;
  student_id: number;
  student_code: string;
  student_name: string;
  student_initials: string;
  type: StudentReportType;
  type_label: string;
  content: string;
  content_preview: string;
  status: StudentReportStatus;
  status_label: string;
  submitted_at: string;
  resolved_at: string | null;
  course_section: StudentReportSection;
  chapter_item: StudentReportChapterItem | null;
  quiz: StudentReportQuiz | null;
}

export interface StudentReportDetail extends StudentReportRow {
  resolved_by_name: string | null;
}

export interface StudentReportSummary {
  total_count: number;
  pending_count: number;
  resolved_count: number;
}

export interface StudentReportListResponse {
  summary: StudentReportSummary;
  count: number;
  page: number;
  page_size: number;
  total_pages: number;
  results: StudentReportRow[];
}

export interface StudentReportListParams {
  q?: string;
  type?: StudentReportType | "all";
  status?: StudentReportStatus | "all";
  page?: number;
  page_size?: number;
}
