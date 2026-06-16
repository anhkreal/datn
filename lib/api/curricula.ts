import { apiFetch } from "@/lib/api/http";
import type {
  BulkCurriculumImportResponse,
  BulkCurriculumSubjectsImportResponse,
  CohortOption,
  Curriculum,
  CurriculumFormPayload,
  CurriculumListParams,
  CurriculumListResponse,
  CurriculumMetadataPayload,
  CurriculumStats,
  CurriculumSubjectDetail,
  CurriculumSubjectPayload,
  MajorOption,
} from "@/lib/api/curricula.types";

function buildQuery(params: CurriculumListParams): string {
  const search = new URLSearchParams();
  if (params.q) search.set("q", params.q);
  if (params.major) search.set("major", params.major);
  if (params.start_year) search.set("start_year", params.start_year);
  if (params.status) search.set("status", params.status);
  if (params.page) search.set("page", String(params.page));
  if (params.page_size) search.set("page_size", String(params.page_size));
  const query = search.toString();
  return query ? `?${query}` : "";
}

export function fetchCurricula(
  params: CurriculumListParams = {},
): Promise<CurriculumListResponse> {
  return apiFetch<CurriculumListResponse>(`/api/admin/curricula${buildQuery(params)}`);
}

export function fetchCurriculumStats(): Promise<CurriculumStats> {
  return apiFetch<CurriculumStats>("/api/admin/curricula/stats");
}

export function fetchCurriculum(id: number): Promise<Curriculum> {
  return apiFetch<Curriculum>(`/api/admin/curricula/${id}`);
}

export function fetchCurriculumSubjects(id: number): Promise<CurriculumSubjectDetail[]> {
  return apiFetch<CurriculumSubjectDetail[]>(`/api/admin/curricula/${id}/subjects`);
}

export function createCurriculum(payload: CurriculumFormPayload): Promise<Curriculum> {
  return apiFetch<Curriculum>("/api/admin/curricula", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateCurriculum(
  id: number,
  payload: Partial<CurriculumFormPayload>,
): Promise<Curriculum> {
  return apiFetch<Curriculum>(`/api/admin/curricula/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function deleteCurriculum(id: number): Promise<void> {
  return apiFetch<void>(`/api/admin/curricula/${id}`, {
    method: "DELETE",
  });
}

export function parseCurriculumFilename(
  filename: string,
): Promise<{ metadata: CurriculumMetadataPayload }> {
  return apiFetch<{ metadata: CurriculumMetadataPayload }>(
    "/api/admin/curricula/parse-filename",
    {
      method: "POST",
      body: JSON.stringify({ filename }),
    },
  );
}

export function bulkImportCurriculum(payload: {
  metadata: CurriculumMetadataPayload;
  subjects: CurriculumSubjectPayload[];
}): Promise<BulkCurriculumImportResponse> {
  return apiFetch<BulkCurriculumImportResponse>("/api/admin/curricula/bulk", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function bulkImportCurriculumSubjects(
  curriculumId: number,
  subjects: CurriculumSubjectPayload[],
): Promise<BulkCurriculumSubjectsImportResponse> {
  return apiFetch<BulkCurriculumSubjectsImportResponse>(
    `/api/admin/curricula/${curriculumId}/subjects/bulk`,
    {
      method: "POST",
      body: JSON.stringify({ subjects }),
    },
  );
}

export function fetchMajors(facultyId?: string): Promise<MajorOption[]> {
  const query = facultyId && facultyId !== "all" ? `?faculty_id=${facultyId}` : "";
  return apiFetch<MajorOption[]>(`/api/admin/majors${query}`);
}

export function fetchCohorts(): Promise<CohortOption[]> {
  return apiFetch<CohortOption[]>("/api/admin/cohorts");
}
