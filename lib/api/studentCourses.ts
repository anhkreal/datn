import { apiFetch } from "@/lib/api/http";
import type {
  StudentCourseDetail,
  StudentCourseFeedbackResponse,
  StudentCourseListParams,
  StudentCourseListResponse,
} from "@/lib/api/studentCourses.types";

function buildQuery(params: Record<string, string | undefined>): string {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "" && value !== "all") {
      search.set(key, value);
    }
  });
  const query = search.toString();
  return query ? `?${query}` : "";
}

export function fetchStudentCourses(
  params: StudentCourseListParams = {},
): Promise<StudentCourseListResponse> {
  return apiFetch<StudentCourseListResponse>(
    `/api/student/courses${buildQuery({
      q: params.q,
      status: params.status,
    })}`,
  );
}

export function fetchStudentCourseDetail(enrollmentId: number): Promise<StudentCourseDetail> {
  return apiFetch<StudentCourseDetail>(`/api/student/courses/${enrollmentId}`);
}

export function submitStudentCourseFeedback(
  enrollmentId: number,
  content: string,
): Promise<StudentCourseFeedbackResponse> {
  return apiFetch<StudentCourseFeedbackResponse>(`/api/student/courses/${enrollmentId}/feedback`, {
    method: "POST",
    body: JSON.stringify({ content }),
  });
}
