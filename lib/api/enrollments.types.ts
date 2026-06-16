export type EnrollmentStatus = "active" | "dropped" | "completed";

export interface EnrollmentFormPayload {
  student_code: string;
  section_code: string;
  status?: EnrollmentStatus;
  enrolled_at?: string;
}

export interface BulkEnrollmentResponse {
  created_count: number;
  error_count: number;
  created: Array<{
    id: number;
    student_code: string;
    student_name: string;
    section_code: string;
    status: EnrollmentStatus;
    enrolled_at: string;
  }>;
  errors: Array<{
    row: number;
    student_code: string;
    section_code: string;
    detail: string;
    code_error: string;
  }>;
}
