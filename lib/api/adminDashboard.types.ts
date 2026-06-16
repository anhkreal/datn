export interface DashboardSemester {
  code: string;
  name: string;
  academic_year: string;
}

export interface DashboardOverview {
  total_accounts: number;
  students_count: number;
  lecturers_count: number;
  admins_count: number;
  accounts_created_this_month: number;
  accounts_growth_percent: number | null;
  open_course_sections: number;
  total_course_sections: number;
  storage_used_bytes: number;
  storage_used_label: string;
  storage_file_count: number;
  violations_current_semester: number;
  most_common_violation_type: string | null;
  current_semester: DashboardSemester | null;
}

export interface DashboardQuickStats {
  faculties_count: number;
  subjects_count: number;
  curricula_count: number;
  teaching_courses_count: number;
}

export interface DashboardCourseSection {
  id: number;
  code: string;
  class_name: string | null;
  subject_code: string;
  subject_name: string;
  lecturer_name: string;
  lecturer_code: string;
  semester_code: string;
  semester_name: string;
  capacity: number;
  enrolled_count: number;
  status: string;
  status_label: string;
  created_at: string;
}

export interface DashboardImportJob {
  id: number;
  file_name: string;
  data_type: string;
  data_type_label: string;
  status: string;
  success_rows: number;
  error_rows: number;
  created_at: string;
}

export interface AdminDashboardData {
  overview: DashboardOverview;
  quick_stats: DashboardQuickStats;
  recent_course_sections: DashboardCourseSection[];
  recent_import_jobs: DashboardImportJob[];
  semester_code: string | null;
}

export interface AdminDashboardParams {
  semester?: string;
}
