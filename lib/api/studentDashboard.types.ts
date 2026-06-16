export interface StudentDashboardWelcome {
  full_name: string;
  quote: string;
}

export interface StudentDashboardSemester {
  code: string;
  name: string;
  academic_year: string;
  label: string;
}

export interface StudentDashboardSummary {
  active_courses: number;
  completed_lessons: number;
  completed_courses: number;
  upcoming_exams_count: number;
  unread_notifications_count: number;
}

export interface StudentDashboardCourse {
  enrollment_id: number;
  course_section_id: number;
  section_code: string;
  class_name: string;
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
  learning_status: "completed" | "in_progress";
  learning_status_label: string;
  pass_status: string;
  pass_status_label: string;
  final_grade: string | null;
  is_completed: boolean;
  study_url: string;
}

export interface StudentDashboardExam {
  quiz_id: number;
  enrollment_id: number;
  subject_code: string;
  subject_name: string;
  quiz_title: string;
  exam_date: string | null;
  exam_date_label: string | null;
  exam_room: string | null;
  days_until: number | null;
  prepare_url: string;
}

export interface StudentDashboardResponse {
  welcome: StudentDashboardWelcome;
  semester: StudentDashboardSemester | null;
  summary: StudentDashboardSummary;
  in_progress_courses: StudentDashboardCourse[];
  upcoming_exams: StudentDashboardExam[];
}
