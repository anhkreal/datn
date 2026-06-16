import { apiFetch } from "@/lib/api/http";
import type {
  LecturerDashboardParams,
  LecturerDashboardResponse,
} from "@/lib/api/lecturerDashboard.types";

function buildQuery(params: Record<string, string | undefined>): string {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "" && value !== "all") {
      search.set(key, value);
    }
  });
  const query = search.toString();
  return query ? `?${query}` : "";
}

export function fetchLecturerDashboard(
  params: LecturerDashboardParams = {},
): Promise<LecturerDashboardResponse> {
  return apiFetch<LecturerDashboardResponse>(
    `/api/lecturer/dashboard${buildQuery({
      semester: params.semester,
      q: params.q,
      report_type: params.report_type,
    })}`,
  );
}
