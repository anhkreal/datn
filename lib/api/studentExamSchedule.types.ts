export interface StudentExamScheduleSummary {
  total_exams: number;
  upcoming_count: number;
  current_semester: string | null;
}

export interface StudentExamScheduleItem {
  id: string;
  quiz_id: number;
  enrollment_id: number;
  course_section_id: number;
  subject_code: string;
  subject_name: string;
  section_code: string;
  semester_name: string;
  quiz_title: string;
  chapter_title: string | null;
  display_title: string;
  phase_label: string;
  schedule_kind?: "exam" | "quiz_window";
  exam_date: string;
  exam_start_time: string | null;
  exam_end_time: string | null;
  open_at?: string | null;
  close_at?: string | null;
  time_label: string | null;
  window_label?: string | null;
  exam_room: string | null;
  room_label: string | null;
  duration_minutes: number;
  is_proctored: boolean;
  quiz_status: string;
  quiz_status_label: string;
  days_until: number | null;
  is_past: boolean;
  is_today: boolean;
  prepare_url: string;
  calendar_dates?: string[];
}

export interface StudentExamScheduleResponse {
  summary: StudentExamScheduleSummary;
  count: number;
  results: StudentExamScheduleItem[];
}

export interface StudentExamScheduleParams {
  month?: string;
  include_past?: boolean;
}
