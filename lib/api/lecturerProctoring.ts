import { apiFetch } from "@/lib/api/http";
import type {
  LecturerProctoringListParams,
  LecturerProctoringListResponse,
  LecturerProctoringStats,
  LecturerProctoringViolation,
} from "@/lib/api/lecturerProctoring.types";
import type { ViolationTypeOption } from "@/lib/api/proctoringReports.types";

function buildQuery(params: Record<string, string | number | boolean | undefined>): string {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === "" || value === "all") return;
    search.set(key, String(value));
  });
  const query = search.toString();
  return query ? `?${query}` : "";
}

export function fetchLecturerProctoringViolations(
  params: LecturerProctoringListParams = {},
): Promise<LecturerProctoringListResponse> {
  return apiFetch<LecturerProctoringListResponse>(
    `/api/lecturer/proctoring/violations${buildQuery({
      q: params.q,
      violation_type: params.violation_type,
      severity: params.severity,
      section_id: params.section_id,
      is_reviewed:
        params.is_reviewed === true ? "true" : params.is_reviewed === false ? "false" : undefined,
      page: params.page,
      page_size: params.page_size,
    })}`,
  );
}

export function fetchLecturerProctoringStats(): Promise<LecturerProctoringStats> {
  return apiFetch<LecturerProctoringStats>("/api/lecturer/proctoring/stats");
}

export function fetchLecturerProctoringViolationTypes(): Promise<ViolationTypeOption[]> {
  return apiFetch<ViolationTypeOption[]>("/api/lecturer/proctoring/violation-types");
}

export function fetchLecturerProctoringViolation(violationId: number): Promise<LecturerProctoringViolation> {
  return apiFetch<LecturerProctoringViolation>(`/api/lecturer/proctoring/violations/${violationId}`);
}

export function updateLecturerProctoringViolationReview(
  violationId: number,
  isReviewed: boolean,
): Promise<LecturerProctoringViolation> {
  return apiFetch<LecturerProctoringViolation>(`/api/lecturer/proctoring/violations/${violationId}`, {
    method: "PATCH",
    body: JSON.stringify({ is_reviewed: isReviewed }),
  });
}

export async function exportLecturerProctoringViolationsCsv(
  params: Omit<LecturerProctoringListParams, "page" | "page_size"> = {},
): Promise<void> {
  const { getAccessToken, getRefreshToken, clearAuthSession } = await import("@/lib/auth/storage");
  const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "";
  const query = buildQuery({
    q: params.q,
    violation_type: params.violation_type,
    severity: params.severity,
    section_id: params.section_id,
    is_reviewed:
      params.is_reviewed === true ? "true" : params.is_reviewed === false ? "false" : undefined,
  });

  async function download(retry: boolean): Promise<void> {
    const headers = new Headers();
    const accessToken = getAccessToken();
    if (accessToken) {
      headers.set("Authorization", `Bearer ${accessToken}`);
    }

    const response = await fetch(`${API_BASE}/api/lecturer/proctoring/violations/export${query}`, { headers });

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
    link.download = "nhat-ky-vi-pham.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  await download(true);
}
