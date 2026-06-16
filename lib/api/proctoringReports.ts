import { apiFetch } from "@/lib/api/http";
import type {
  ProctoringReportStats,
  ProctoringViolationListParams,
  ProctoringViolationListResponse,
  ViolationTypeOption,
} from "@/lib/api/proctoringReports.types";

function buildQuery(params: ProctoringViolationListParams): string {
  const search = new URLSearchParams();
  if (params.q) search.set("q", params.q);
  if (params.violation_type) search.set("violation_type", params.violation_type);
  if (params.semester) search.set("semester", params.semester);
  if (params.page) search.set("page", String(params.page));
  if (params.page_size) search.set("page_size", String(params.page_size));
  const query = search.toString();
  return query ? `?${query}` : "";
}

export function fetchProctoringViolations(
  params: ProctoringViolationListParams = {},
): Promise<ProctoringViolationListResponse> {
  return apiFetch<ProctoringViolationListResponse>(
    `/api/admin/proctoring/violations${buildQuery(params)}`,
  );
}

export function fetchProctoringReportStats(
  semester?: string,
): Promise<ProctoringReportStats> {
  const query = semester ? `?semester=${encodeURIComponent(semester)}` : "";
  return apiFetch<ProctoringReportStats>(`/api/admin/proctoring/stats${query}`);
}

export function fetchProctoringViolationTypes(): Promise<ViolationTypeOption[]> {
  return apiFetch<ViolationTypeOption[]>("/api/admin/proctoring/violation-types");
}

export type ProctoringExportParams = Pick<
  ProctoringViolationListParams,
  "q" | "violation_type" | "semester"
>;

function buildExportQuery(params: ProctoringExportParams): string {
  const search = new URLSearchParams();
  if (params.q) search.set("q", params.q);
  if (params.violation_type && params.violation_type !== "all") {
    search.set("violation_type", params.violation_type);
  }
  if (params.semester) search.set("semester", params.semester);
  const query = search.toString();
  return query ? `?${query}` : "";
}

export async function exportProctoringViolationsCsv(
  params: ProctoringExportParams = {},
): Promise<void> {
  const { getAccessToken, getRefreshToken, clearAuthSession } = await import(
    "@/lib/auth/storage"
  );

  const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "";
  const path = `/api/admin/proctoring/violations/export${buildExportQuery(params)}`;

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
        document.cookie = `lms_access_token=${encodeURIComponent(data.access)}; path=/; max-age=${604800}; SameSite=Lax`;
        return download(false);
      }
      clearAuthSession();
    }

    if (!response.ok) {
      let message = "Không thể export CSV.";
      try {
        const error = (await response.json()) as { detail?: string };
        if (error.detail) message = error.detail;
      } catch {
        // ignore
      }
      throw new Error(message);
    }

    const blob = await response.blob();
    const disposition = response.headers.get("Content-Disposition") ?? "";
    const match = disposition.match(/filename="([^"]+)"/);
    const filename = match?.[1] ?? `bao_cao_vi_pham_${Date.now()}.csv`;

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  await download(true);
}
