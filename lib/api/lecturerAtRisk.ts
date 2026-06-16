import { apiFetch } from "@/lib/api/http";

export interface AtRiskSignal {
  code: string;
  label: string;
  points: number;
}

export interface AtRiskStudentRow {
  enrollment_id: number;
  student_code: string;
  student_name: string;
  final_grade: string | null;
  risk_score: number;
  risk_level: "low" | "medium" | "high";
  risk_level_label: string;
  progress_percent: number;
  quiz_average: string | null;
  violation_count: number;
  signals: AtRiskSignal[];
  is_at_risk: boolean;
}

export interface SectionAtRiskResponse {
  section_id: number;
  section_code: string;
  summary: {
    student_count: number;
    at_risk_count: number;
    high_risk_count: number;
  };
  results: AtRiskStudentRow[];
}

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

export function fetchSectionAtRisk(
  sectionId: number,
  params: { q?: string; min_risk_score?: number } = {},
): Promise<SectionAtRiskResponse> {
  return apiFetch(
    `/api/lecturer/course-sections/${sectionId}/at-risk${buildQuery(params)}`,
  );
}

export async function exportSectionAtRiskCsv(sectionId: number): Promise<void> {
  const { getAccessToken, getRefreshToken, clearAuthSession } = await import("@/lib/auth/storage");
  const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "";

  async function download(retry: boolean): Promise<void> {
    const headers = new Headers();
    const accessToken = getAccessToken();
    if (accessToken) {
      headers.set("Authorization", `Bearer ${accessToken}`);
    }

    const response = await fetch(
      `${API_BASE}/api/lecturer/course-sections/${sectionId}/at-risk/export`,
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
      throw new Error("Không thể xuất danh sách sinh viên có nguy cơ.");
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `at-risk-lop-${sectionId}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  await download(true);
}
