import { apiFetch } from "@/lib/api/http";
import type {
  SectionProgressParams,
  SectionProgressResponse,
  StudentProgressDetailResponse,
} from "@/lib/api/lecturerProgress.types";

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

export function fetchSectionProgress(
  sectionId: number,
  params: SectionProgressParams = {},
): Promise<SectionProgressResponse> {
  return apiFetch<SectionProgressResponse>(
    `/api/lecturer/course-sections/${sectionId}/progress${buildQuery(params)}`,
  );
}

export function fetchStudentProgressDetail(
  sectionId: number,
  enrollmentId: number,
): Promise<StudentProgressDetailResponse> {
  return apiFetch<StudentProgressDetailResponse>(
    `/api/lecturer/course-sections/${sectionId}/progress/students/${enrollmentId}`,
  );
}

export async function exportSectionProgressCsv(
  sectionId: number,
  params: Pick<SectionProgressParams, "q" | "sort"> = {},
): Promise<void> {
  const { getAccessToken, getRefreshToken, clearAuthSession } = await import("@/lib/auth/storage");
  const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "";
  const query = buildQuery(params);

  async function download(retry: boolean): Promise<void> {
    const headers = new Headers();
    const accessToken = getAccessToken();
    if (accessToken) {
      headers.set("Authorization", `Bearer ${accessToken}`);
    }

    const response = await fetch(
      `${API_BASE}/api/lecturer/course-sections/${sectionId}/progress/export${query}`,
      { headers },
    );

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
    link.download = `tien-do-lop-${sectionId}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  await download(true);
}
