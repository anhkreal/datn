export type StudentLearningStatus = "in_progress" | "completed";

export interface StudentCourseCard {
  enrollment_id: number;
  course_section_id: number;
  section_code: string;
  class_name: string | null;
  subject_code: string;
  subject_name: string;
  faculty_label: string;
  teaching_course_id: number;
  teaching_course_title: string;
  lecturer_name: string;
  lecturer_title: string | null;
  lecturer_email: string;
  semester_name: string;
  semester_code: string;
  progress_percent: number;
  learning_status: StudentLearningStatus;
  learning_status_label: string;
  pass_status: string;
  pass_status_label: string;
  final_grade: string | null;
  is_completed: boolean;
}

export interface StudentCourseDetail extends StudentCourseCard {
  chapter_count: number;
  video_count: number;
  document_count: number;
  quiz_count: number;
  study_url: string;
}

export interface StudentCourseListResponse {
  count: number;
  results: StudentCourseCard[];
}

export interface StudentCourseListParams {
  q?: string;
  status?: StudentLearningStatus | "all";
}

export interface StudentCourseFeedbackResponse {
  id: number;
  content: string;
  submitted_at: string;
  status: string;
}
