import { apiFetch } from "@/lib/api/http";
import type {
  StudentExamScheduleParams,
  StudentExamScheduleResponse,
} from "@/lib/api/studentExamSchedule.types";

function buildQuery(params: Record<string, string | undefined>): string {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      search.set(key, value);
    }
  });
  const query = search.toString();
  return query ? `?${query}` : "";
}

export function fetchStudentExamSchedules(
  params: StudentExamScheduleParams = {},
): Promise<StudentExamScheduleResponse> {
  return apiFetch<StudentExamScheduleResponse>(
    `/api/student/exam-schedules${buildQuery({
      month: params.month,
      include_past: params.include_past ? "true" : undefined,
    })}`,
  );
}
