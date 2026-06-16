import { apiFetch } from "@/lib/api/http";
import type { StudentLearningPathResponse } from "@/lib/api/studentLearningPath.types";

export function fetchStudentLearningPath(): Promise<StudentLearningPathResponse> {
  return apiFetch<StudentLearningPathResponse>("/api/student/learning-path");
}
