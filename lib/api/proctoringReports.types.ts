export type ViolationType =
  | "TAB_SWITCH"
  | "BLUR"
  | "MULTI_FACE"
  | "NO_FACE"
  | "KEYBOARD_ACTIVITY"
  | "CURSOR_OUT_OF_BOUNDS";

export interface ViolationTypeOption {
  value: ViolationType;
  label: string;
}

export interface ProctoringViolationStudent {
  id: number;
  full_name: string;
  user_code: string;
}

export interface ProctoringViolationCourseSection {
  id: number;
  code: string;
  subject_code: string;
  subject_name: string;
}

export interface ProctoringViolationQuiz {
  id: number;
  title: string;
}

export interface ProctoringViolation {
  id: number;
  violation_type: ViolationType;
  violation_type_label: string;
  description: string;
  detected_at: string;
  is_reviewed: boolean;
  session_id: number;
  student: ProctoringViolationStudent;
  course_section: ProctoringViolationCourseSection;
  quiz: ProctoringViolationQuiz;
}

export interface ProctoringViolationListParams {
  q?: string;
  violation_type?: string;
  semester?: string;
  page?: number;
  page_size?: number;
}

export interface ProctoringViolationListResponse {
  count: number;
  page: number;
  page_size: number;
  total_pages: number;
  results: ProctoringViolation[];
}

export interface ProctoringTopCourseSection {
  id: number;
  code: string;
  subject_code: string;
  subject_name: string;
  label: string;
  violation_count: number;
}

export interface ProctoringReportStats {
  total_violations: number;
  most_common_violation_type: ViolationType | null;
  most_common_violation_label: string | null;
  most_common_violation_count: number;
  top_course_section: ProctoringTopCourseSection | null;
  semester_code: string | null;
  generated_at: string;
}
