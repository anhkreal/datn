import type { CourseSectionStatus, Semester } from "@/lib/api/courseSections.types";

export interface LecturerCourseSection {
  id: number;
  code: string;
  class_name?: string | null;
  display_title: string;
  subject_code: string;
  subject_name: string;
  lecturer_name: string;
  lecturer_code: string;
  semester_code: string;
  semester_name: string;
  academic_year: string;
  capacity: number;
  enrolled_count: number;
  status: CourseSectionStatus;
  status_label: string;
  created_at: string;
}

export interface LecturerGradeComponent {
  id: number;
  code: string;
  name: string;
  weight: string;
  max_score: string;
  sort_order: number;
  quiz_id: number | null;
  is_quiz_linked: boolean;
}

export interface LecturerGradebookSummary {
  component_count: number;
  total_weight: string;
  weights_valid: boolean;
  pass_threshold: string;
}

export interface LecturerEnrollmentScore {
  component_id: number;
  code: string;
  name: string;
  score: string | null;
  is_quiz_linked: boolean;
}

export interface LecturerEnrollmentRow {
  id: number;
  student_code: string;
  student_name: string;
  status: string;
  pass_status: string;
  pass_status_label: string;
  final_grade: string | null;
  component_scores: LecturerEnrollmentScore[];
}

export interface LecturerCourseSectionListParams {
  q?: string;
  semester?: string;
  status?: string;
  page?: number;
  page_size?: number;
}

export interface LecturerCourseSectionListResponse {
  count: number;
  page: number;
  page_size: number;
  total_pages: number;
  results: LecturerCourseSection[];
}

export interface LecturerCourseSectionDetailResponse {
  section: LecturerCourseSection;
  grade_components: LecturerGradeComponent[];
  gradebook_summary: LecturerGradebookSummary;
}

export interface LecturerEnrollmentListResponse {
  count: number;
  page: number;
  page_size: number;
  total_pages: number;
  grade_components: LecturerGradeComponent[];
  gradebook_summary?: LecturerGradebookSummary;
  results: LecturerEnrollmentRow[];
}

export interface LecturerEnrollmentListParams {
  q?: string;
  page?: number;
  page_size?: number;
}

export type GradeComponentUpsertPayload = {
  id?: number | null;
  code: string;
  name: string;
  weight: string;
  max_score: string;
  sort_order: number;
};

export type LecturerCourseSectionExportParams = Pick<
  LecturerCourseSectionListParams,
  "q" | "semester" | "status"
>;

export type { Semester };
