import { apiFetch } from "@/lib/api/http";
import type {
  StudentDashboardResponse,
} from "@/lib/api/studentDashboard.types";

export function fetchStudentDashboard(): Promise<StudentDashboardResponse> {
  return apiFetch<StudentDashboardResponse>("/api/student/dashboard");
}
