import { resolveApiBase } from "@/lib/api/http";
import { apiFetch } from "@/lib/api/http";
import type {
  StudentStudyMaterialDetail,
  StudentStudyProgressResponse,
  StudentStudyReportResponse,
  StudentStudyWorkspace,
} from "@/lib/api/studentStudy.types";

export function fetchStudentStudyWorkspace(enrollmentId: number): Promise<StudentStudyWorkspace> {
  return apiFetch<StudentStudyWorkspace>(`/api/student/courses/${enrollmentId}/study`);
}

export function fetchStudentMaterialDetail(
  enrollmentId: number,
  itemId: number,
): Promise<StudentStudyMaterialDetail> {
  return apiFetch<StudentStudyMaterialDetail>(
    `/api/student/courses/${enrollmentId}/materials/${itemId}`,
  );
}

export function updateStudentStudyProgress(
  enrollmentId: number,
  payload: {
    chapter_item_id: number;
    progress_percent: number;
    last_position_seconds?: number;
  },
): Promise<StudentStudyProgressResponse> {
  return apiFetch<StudentStudyProgressResponse>(`/api/student/courses/${enrollmentId}/progress`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function submitStudentMaterialReport(
  enrollmentId: number,
  payload: { chapter_item_id: number; content: string },
): Promise<StudentStudyReportResponse> {
  return apiFetch<StudentStudyReportResponse>(`/api/student/courses/${enrollmentId}/reports`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function buildStudentMaterialDownloadUrl(
  enrollmentId: number,
  itemId: number,
  inline = false,
): string {
  const query = inline ? "?inline=1" : "";
  return `${resolveApiBase()}/api/student/courses/${enrollmentId}/materials/${itemId}/download${query}`;
}

export async function fetchStudentMaterialBlobUrl(
  enrollmentId: number,
  itemId: number,
  inline = true,
): Promise<string> {
  const { getAccessToken, getRefreshToken, clearAuthSession } = await import("@/lib/auth/storage");
  const API_BASE = resolveApiBase();
  const path = `/api/student/courses/${enrollmentId}/materials/${itemId}/download${inline ? "?inline=1" : ""}`;

  async function fetchBlob(retry: boolean): Promise<string> {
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
        return fetchBlob(false);
      }
      clearAuthSession();
    }

    if (!response.ok) {
      throw new Error("Không thể tải học liệu.");
    }

    const blob = await response.blob();
    return URL.createObjectURL(blob);
  }

  return fetchBlob(true);
}

export async function downloadStudentMaterial(
  enrollmentId: number,
  itemId: number,
  filename: string,
): Promise<void> {
  const { getAccessToken, getRefreshToken, clearAuthSession } = await import("@/lib/auth/storage");
  const API_BASE = resolveApiBase();
  const path = `/api/student/courses/${enrollmentId}/materials/${itemId}/download`;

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
      throw new Error("Không thể tải xuống học liệu.");
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  await download(true);
}
