import { apiFetch } from "@/lib/api/http";
import type {
  AdminDashboardData,
  AdminDashboardParams,
} from "@/lib/api/adminDashboard.types";

function buildQuery(params: AdminDashboardParams): string {
  const search = new URLSearchParams();
  if (params.semester) search.set("semester", params.semester);
  const query = search.toString();
  return query ? `?${query}` : "";
}

export function fetchAdminDashboard(
  params: AdminDashboardParams = {},
): Promise<AdminDashboardData> {
  return apiFetch<AdminDashboardData>(`/api/admin/dashboard${buildQuery(params)}`);
}
