export interface StudentResultsSummary {
  total_courses: number;
  average_progress: number;
  average_final_grade: string | null;
}

export interface StudentQuizColumn {
  code: string;
  name: string;
  index: number;
  sort_order: number;
}

export interface StudentQuizScore {
  index: number;
  code: string;
  name: string;
  quiz_id: number | null;
  quiz_title: string | null;
  score: string | null;
  weight: string | null;
}

export interface StudentCourseResult {
  enrollment_id: number;
  section_code: string;
  subject_code: string;
  subject_name: string;
  display_name: string;
  semester_name: string;
  progress_percent: number;
  final_grade: string | null;
  pass_status: string;
  pass_status_label: string;
  learning_status: "completed" | "on_track" | "in_progress";
  learning_status_label: string;
  quiz_scores: StudentQuizScore[];
}

export interface StudentQuizAttemptRow {
  id: number;
  quiz_id: number;
  enrollment_id: number;
  subject_code: string;
  subject_name: string;
  quiz_title: string;
  submitted_at: string | null;
  submitted_at_label: string | null;
  status: string;
  status_label: string;
  score: string | null;
  max_score: string | null;
  score_label: string | null;
  detail_url: string;
}

export interface StudentResultsResponse {
  summary: StudentResultsSummary;
  quiz_columns: StudentQuizColumn[];
  courses: StudentCourseResult[];
  quiz_attempts: StudentQuizAttemptRow[];
  report_url: string;
}

export interface StudentResultsParams {
  enrollment_id?: number;
}
