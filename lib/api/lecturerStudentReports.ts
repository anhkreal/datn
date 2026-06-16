import { apiFetch } from "@/lib/api/http";
import type {
  StudentReportDetail,
  StudentReportListParams,
  StudentReportListResponse,
  StudentReportStatus,
} from "@/lib/api/lecturerStudentReports.types";

function buildQuery(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "" && value !== "all") {
      search.set(key, String(value));
    }
  });
  const query = search.toString();
  return query ? `?${query}` : "";
}

export function fetchLecturerStudentReports(
  params: StudentReportListParams = {},
): Promise<StudentReportListResponse> {
  return apiFetch<StudentReportListResponse>(
    `/api/lecturer/student-reports${buildQuery(params)}`,
  );
}

export function fetchLecturerStudentReport(reportId: number): Promise<StudentReportDetail> {
  return apiFetch<StudentReportDetail>(`/api/lecturer/student-reports/${reportId}`);
}

export function updateLecturerStudentReportStatus(
  reportId: number,
  status: StudentReportStatus,
): Promise<StudentReportDetail> {
  return apiFetch<StudentReportDetail>(`/api/lecturer/student-reports/${reportId}`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export function deleteLecturerStudentReport(reportId: number): Promise<void> {
  return apiFetch<void>(`/api/lecturer/student-reports/${reportId}`, {
    method: "DELETE",
  });
}

export async function exportLecturerStudentReportsCsv(
  params: Pick<StudentReportListParams, "q" | "type" | "status"> = {},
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

    const response = await fetch(`${API_BASE}/api/lecturer/student-reports/export${query}`, { headers });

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
    link.download = "bao-cao-sinh-vien.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  await download(true);
}
