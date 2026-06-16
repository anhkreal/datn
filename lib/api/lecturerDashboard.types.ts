import type { StudentReportRow, StudentReportType } from "@/lib/api/lecturerStudentReports.types";

export interface LecturerDashboardSemester {
  code: string;
  name: string;
  academic_year: string;
  label: string;
}

export interface LecturerDashboardSummary {
  course_section_count: number;
  total_students: number;
  pending_reports_count: number;
  recent_violations_24h: number;
}

export interface LecturerDashboardSection {
  id: number;
  index: number;
  code: string;
  subject_code: string;
  subject_name: string;
  teaching_course_id: number;
  enrolled_count: number;
  published_material_count: number;
  total_material_count: number;
  materials_label: string;
  status: string;
  status_label: string;
}

export interface LecturerDashboardResponse {
  semester: LecturerDashboardSemester | null;
  summary: LecturerDashboardSummary;
  course_sections: LecturerDashboardSection[];
  recent_reports: StudentReportRow[];
  generated_at: string;
}

export interface LecturerDashboardParams {
  semester?: string;
  q?: string;
  report_type?: StudentReportType | "all";
}
