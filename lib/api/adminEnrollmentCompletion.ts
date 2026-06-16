import { apiFetch } from "@/lib/api/http";

export type CreditsFilter = "all" | "confirmed" | "pending" | "not_eligible";

export interface AdminEnrollmentCompletionRow {
  id: number;
  student_code: string;
  student_name: string;
  status: string;
  pass_status: string;
  pass_status_label: string;
  final_grade: string | null;
  credits: string;
  credits_confirmed: boolean;
  credits_confirmed_at: string | null;
  credits_confirmed_by_name: string | null;
  can_confirm: boolean;
  can_revoke: boolean;
}

export interface AdminEnrollmentCompletionListResponse {
  section: {
    id: number;
    code: string;
    subject_code: string;
    subject_name: string;
    credits: string;
    semester_name: string;
  };
  summary: {
    total: number;
    confirmed_count: number;
    pending_count: number;
    passed_count: number;
  };
  count: number;
  page: number;
  page_size: number;
  total_pages: number;
  results: AdminEnrollmentCompletionRow[];
}

export interface BulkConfirmCreditsResponse {
  confirmed_count: number;
  skipped_count: number;
  error_count: number;
  confirmed_ids: number[];
  skipped_ids: number[];
  errors: Array<{
    enrollment_id: number;
    student_code: string;
    detail: string;
    code: string;
  }>;
}

function buildQuery(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "" && value !== "all") {
      search.set(key, String(value));
    }
  }
  const query = search.toString();
  return query ? `?${query}` : "";
}

export function fetchAdminSectionEnrollmentsCompletion(
  sectionId: number,
  params?: {
    q?: string;
    credits_filter?: CreditsFilter;
    page?: number;
    page_size?: number;
  },
): Promise<AdminEnrollmentCompletionListResponse> {
  return apiFetch<AdminEnrollmentCompletionListResponse>(
    `/api/admin/course-sections/${sectionId}/enrollments/completion${buildQuery(params ?? {})}`,
  );
}

export function confirmEnrollmentCredits(
  sectionId: number,
  enrollmentId: number,
): Promise<AdminEnrollmentCompletionRow> {
  return apiFetch<AdminEnrollmentCompletionRow>(
    `/api/admin/course-sections/${sectionId}/enrollments/${enrollmentId}/confirm-credits`,
    { method: "POST" },
  );
}

export function revokeEnrollmentCredits(
  sectionId: number,
  enrollmentId: number,
): Promise<AdminEnrollmentCompletionRow> {
  return apiFetch<AdminEnrollmentCompletionRow>(
    `/api/admin/course-sections/${sectionId}/enrollments/${enrollmentId}/revoke-credits`,
    { method: "POST" },
  );
}

export function bulkConfirmEnrollmentCredits(
  sectionId: number,
  enrollmentIds: number[],
): Promise<BulkConfirmCreditsResponse> {
  return apiFetch<BulkConfirmCreditsResponse>(
    `/api/admin/course-sections/${sectionId}/enrollments/completion/bulk`,
    {
      method: "POST",
      body: JSON.stringify({ enrollment_ids: enrollmentIds }),
    },
  );
}
