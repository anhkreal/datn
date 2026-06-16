import type { BulkEnrollmentResponse, EnrollmentFormPayload } from "@/lib/api/enrollments.types";
import { apiFetch } from "@/lib/api/http";

export function bulkCreateEnrollments(
  enrollments: EnrollmentFormPayload[],
): Promise<BulkEnrollmentResponse> {
  return apiFetch<BulkEnrollmentResponse>("/api/admin/enrollments/bulk", {
    method: "POST",
    body: JSON.stringify({ enrollments }),
  });
}
