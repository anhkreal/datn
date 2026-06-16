import { apiFetch } from "@/lib/api/http";
import type { StudentCourseResult } from "@/lib/api/studentResults.types";

export interface StudentTranscriptResponse {
  student: {
    id: number;
    full_name: string;
    user_code: string;
    curriculum_name: string | null;
    major_name: string | null;
    cohort_name: string | null;
  };
  summary: {
    total_courses: number;
    average_progress: number;
    average_final_grade: string | null;
    total_credits: number;
    semester_count: number;
    course_count: number;
  };
  semesters: Array<{
    semester_name: string;
    course_count: number;
    courses: StudentCourseResult[];
  }>;
  quiz_attempts: unknown[];
}

export function fetchStudentTranscript(): Promise<StudentTranscriptResponse> {
  return apiFetch("/api/student/transcript");
}

export async function exportStudentTranscriptCsv(): Promise<void> {
  const { getAccessToken, getRefreshToken, clearAuthSession } = await import("@/lib/auth/storage");
  const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "";

  async function download(retry: boolean): Promise<void> {
    const headers = new Headers();
    const accessToken = getAccessToken();
    if (accessToken) {
      headers.set("Authorization", `Bearer ${accessToken}`);
    }

    const response = await fetch(`${API_BASE}/api/student/transcript/export`, { headers });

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
      throw new Error("Không thể xuất bảng điểm tích lũy.");
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "bang-diem-tich-luy.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  await download(true);
}
