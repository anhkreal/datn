import { apiFetch } from "@/lib/api/http";
import type { StudentResultsParams, StudentResultsResponse } from "@/lib/api/studentResults.types";

function buildQuery(params: Record<string, string | undefined>): string {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      search.set(key, value);
    }
  });
  const query = search.toString();
  return query ? `?${query}` : "";
}

export function fetchStudentResults(
  params: StudentResultsParams = {},
): Promise<StudentResultsResponse> {
  return apiFetch<StudentResultsResponse>(
    `/api/student/results${buildQuery({
      enrollment_id: params.enrollment_id ? String(params.enrollment_id) : undefined,
    })}`,
  );
}
