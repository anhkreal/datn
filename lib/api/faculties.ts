import { apiFetch } from "@/lib/api/http";
import type {
  BulkFacultyResponse,
  Faculty,
  FacultyFormPayload,
  FacultyListParams,
  FacultyListResponse,
} from "@/lib/api/faculties.types";

function buildQuery(params: FacultyListParams): string {
  const search = new URLSearchParams();
  if (params.q) search.set("q", params.q);
  if (params.is_active) search.set("is_active", params.is_active);
  if (params.page) search.set("page", String(params.page));
  if (params.page_size) search.set("page_size", String(params.page_size));
  const query = search.toString();
  return query ? `?${query}` : "";
}

export function fetchFaculties(params: FacultyListParams = {}): Promise<FacultyListResponse> {
  return apiFetch<FacultyListResponse>(`/api/admin/faculties${buildQuery(params)}`);
}

export function createFaculty(payload: FacultyFormPayload): Promise<Faculty> {
  return apiFetch<Faculty>("/api/admin/faculties", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateFaculty(
  id: number,
  payload: Partial<FacultyFormPayload>,
): Promise<Faculty> {
  return apiFetch<Faculty>(`/api/admin/faculties/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function deleteFaculty(id: number): Promise<void> {
  return apiFetch<void>(`/api/admin/faculties/${id}`, {
    method: "DELETE",
  });
}

export function bulkCreateFaculties(
  faculties: FacultyFormPayload[],
): Promise<BulkFacultyResponse> {
  return apiFetch<BulkFacultyResponse>("/api/admin/faculties/bulk", {
    method: "POST",
    body: JSON.stringify({ faculties }),
  });
}
