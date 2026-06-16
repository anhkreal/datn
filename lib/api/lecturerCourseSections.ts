import { apiFetch } from "@/lib/api/http";
import type {
  GradeComponentUpsertPayload,
  LecturerCourseSectionDetailResponse,
  LecturerCourseSectionExportParams,
  LecturerCourseSectionListParams,
  LecturerCourseSectionListResponse,
  LecturerEnrollmentListParams,
  LecturerEnrollmentListResponse,
  LecturerGradebookSummary,
  LecturerGradeComponent,
  Semester,
} from "@/lib/api/lecturerCourseSections.types";

export type { GradeComponentUpsertPayload };

function buildQuery(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      search.set(key, String(value));
    }
  });
  const query = search.toString();
  return query ? `?${query}` : "";
}

export function fetchLecturerCourseSections(
  params: LecturerCourseSectionListParams = {},
): Promise<LecturerCourseSectionListResponse> {
  return apiFetch<LecturerCourseSectionListResponse>(
    `/api/lecturer/course-sections${buildQuery(params)}`,
  );
}

export function fetchLecturerCourseSection(
  sectionId: number,
): Promise<LecturerCourseSectionDetailResponse> {
  return apiFetch<LecturerCourseSectionDetailResponse>(
    `/api/lecturer/course-sections/${sectionId}`,
  );
}

export function fetchLecturerSectionEnrollments(
  sectionId: number,
  params: LecturerEnrollmentListParams = {},
): Promise<LecturerEnrollmentListResponse> {
  return apiFetch<LecturerEnrollmentListResponse>(
    `/api/lecturer/course-sections/${sectionId}/enrollments${buildQuery(params)}`,
  );
}

export function fetchLecturerSemesters(): Promise<Semester[]> {
  return apiFetch<Semester[]>("/api/lecturer/semesters");
}

async function downloadCsv(path: string, filename: string): Promise<void> {
  const { getAccessToken, getRefreshToken, clearAuthSession } = await import("@/lib/auth/storage");
  const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "";

  async function download(retry: boolean): Promise<void> {
    const headers = new Headers();
    const accessToken = getAccessToken();
    if (accessToken) {
      headers.set("Authorization", `Bearer ${accessToken}`);
    }

    const response = await fetch(`${API_BASE}${path}`, { headers });

    if (response.status === 401 && retry && getRefreshToken()) {
      const refreshResponse = await fetch(`${API_BASE}/api/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh: getRefreshToken() }),
      });
      if (refreshResponse.ok) {
        const data = (await refreshResponse.json()) as { access: string };
        localStorage.setItem("lms_access_token", data.access);
        document.cookie = `lms_access_token=${encodeURIComponent(data.access)}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
        return download(false);
      }
      clearAuthSession();
    }

    if (!response.ok) {
      throw new Error("Không thể xuất file CSV.");
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  await download(true);
}

export function exportLecturerCourseSectionsCsv(
  params: LecturerCourseSectionExportParams = {},
): Promise<void> {
  const query = buildQuery({
    q: params.q,
    semester: params.semester && params.semester !== "all" ? params.semester : undefined,
    status: params.status && params.status !== "all" ? params.status : undefined,
  });
  return downloadCsv(`/api/lecturer/course-sections/export${query}`, "lop-hoc-phan.csv");
}

export function updateLecturerGradeComponents(
  sectionId: number,
  components: GradeComponentUpsertPayload[],
): Promise<{ grade_components: LecturerGradeComponent[]; summary: LecturerGradebookSummary }> {
  return apiFetch(`/api/lecturer/course-sections/${sectionId}/grade-components`, {
    method: "PUT",
    body: JSON.stringify({ components }),
  });
}

export function updateLecturerEnrollmentGrade(
  sectionId: number,
  enrollmentId: number,
  payload: { component_id: number; score: string | null; notes?: string },
): Promise<{ final_grade: string | null; pass_status: string; score: string | null }> {
  return apiFetch(`/api/lecturer/course-sections/${sectionId}/enrollments/${enrollmentId}/grades`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function recalculateLecturerGradebook(
  sectionId: number,
): Promise<{ recalculated_count: number; enrollment_count: number; summary: LecturerGradebookSummary }> {
  return apiFetch(`/api/lecturer/course-sections/${sectionId}/gradebook/recalculate`, {
    method: "POST",
  });
}

export function publishLecturerGradebook(
  sectionId: number,
): Promise<{ published_count: number; subject_name: string; summary: LecturerGradebookSummary }> {
  return apiFetch(`/api/lecturer/course-sections/${sectionId}/gradebook/publish`, {
    method: "POST",
  });
}

export function exportLecturerSectionEnrollmentsCsv(
  sectionId: number,
  params: Pick<LecturerEnrollmentListParams, "q"> = {},
): Promise<void> {
  const query = buildQuery({ q: params.q });
  return downloadCsv(
    `/api/lecturer/course-sections/${sectionId}/enrollments/export${query}`,
    `lop-hp-${sectionId}-sinh-vien.csv`,
  );
}
