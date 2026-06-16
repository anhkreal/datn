export type StudentStudyMaterialType = "video" | "pdf" | "docx" | "practice" | "quiz";

export type StudentStudyCompletionStatus = "not_started" | "in_progress" | "completed";

export interface StudentStudyItem {
  id: number;
  chapter_id: number;
  item_number: string;
  title: string;
  description: string | null;
  material_type: StudentStudyMaterialType;
  material_type_label: string;
  is_quiz: boolean;
  quiz_id: number | null;
  quiz_status: string | null;
  quiz_status_label: string | null;
  attempt_status: string | null;
  attempt_status_label: string | null;
  progress_percent: number;
  completion_status: StudentStudyCompletionStatus;
  last_position_seconds: number;
  duration_seconds: number | null;
  duration_label: string | null;
  file_name: string | null;
  file_size_label: string | null;
  mime_type: string | null;
  has_file: boolean;
  download_url: string | null;
}

export interface StudentStudyChapter {
  id: number;
  title: string;
  description: string | null;
  progress_percent: number;
  items: StudentStudyItem[];
}

export interface StudentStudyWorkspace {
  enrollment_id: number;
  course_section_id: number;
  section_code: string;
  subject_code: string;
  subject_name: string;
  teaching_course_title: string;
  progress_percent: number;
  completed_items: number;
  total_items: number;
  chapters: StudentStudyChapter[];
  items: StudentStudyItem[];
}

export interface StudentStudyMaterialDetail extends StudentStudyItem {
  chapter_title: string;
  subject_name: string;
}

export interface StudentStudyProgressResponse {
  chapter_item_id: number;
  progress_percent: number;
  last_position_seconds: number;
  completion_status: StudentStudyCompletionStatus;
  course_progress_percent: number;
  completed_items: number;
  total_items: number;
}

export interface StudentStudyReportResponse {
  id: number;
  content: string;
  submitted_at: string;
  status: string;
}
