export type ImportDataType =
  | "faculties"
  | "lecturer_accounts"
  | "student_accounts"
  | "subjects"
  | "teaching_courses"
  | "course_sections"
  | "enrollments"
  | "curricula";

export type ImportJobStatus = "pending" | "processing" | "success" | "failed";

export interface ImportTypeOption {
  value: ImportDataType;
  label: string;
  template_filename: string;
  requires_semester: boolean;
}

export interface ImportJob {
  id: number;
  file_name: string;
  data_type: ImportDataType;
  data_type_label: string;
  semester_code: string | null;
  file_size_bytes: number;
  status: ImportJobStatus;
  total_rows: number;
  success_rows: number;
  error_rows: number;
  error_log: Array<{ row?: number | null; detail?: string; code?: string }>;
  imported_by_name: string;
  created_at: string;
  completed_at: string | null;
  progress_percent: number;
  progress_message: string;
}

export interface ImportJobListParams {
  data_type?: string;
  page?: number;
  page_size?: number;
}

export interface ImportJobListResponse {
  count: number;
  page: number;
  page_size: number;
  total_pages: number;
  results: ImportJob[];
}

export interface CreateImportJobParams {
  file: File;
  data_type: ImportDataType;
  semester_code?: string;
}
