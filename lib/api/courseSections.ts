import { apiFetch } from "@/lib/api/http";
import type {
  BulkCourseSectionResponse,
  BulkTeachingCourseResponse,
  CourseSection,
  CourseSectionFormPayload,
  CourseSectionListParams,
  PaginatedResponse,
  Semester,
  TeachingCourse,
  TeachingCourseFormPayload,
  TeachingCourseListParams,
} from "@/lib/api/courseSections.types";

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

export function fetchTeachingCourses(
  params: TeachingCourseListParams = {},
): Promise<PaginatedResponse<TeachingCourse>> {
  return apiFetch<PaginatedResponse<TeachingCourse>>(
    `/api/admin/teaching-courses${buildQuery(params)}`,
  );
}

export function createTeachingCourse(
  payload: TeachingCourseFormPayload,
): Promise<TeachingCourse> {
  return apiFetch<TeachingCourse>("/api/admin/teaching-courses", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateTeachingCourse(
  id: number,
  payload: Partial<TeachingCourseFormPayload>,
): Promise<TeachingCourse> {
  return apiFetch<TeachingCourse>(`/api/admin/teaching-courses/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function deleteTeachingCourse(id: number): Promise<void> {
  return apiFetch<void>(`/api/admin/teaching-courses/${id}`, {
    method: "DELETE",
  });
}

export function fetchCourseSections(
  params: CourseSectionListParams = {},
): Promise<PaginatedResponse<CourseSection>> {
  return apiFetch<PaginatedResponse<CourseSection>>(
    `/api/admin/course-sections${buildQuery(params)}`,
  );
}

export function createCourseSection(
  payload: CourseSectionFormPayload,
): Promise<CourseSection> {
  return apiFetch<CourseSection>("/api/admin/course-sections", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateCourseSection(
  id: number,
  payload: Partial<CourseSectionFormPayload>,
): Promise<CourseSection> {
  return apiFetch<CourseSection>(`/api/admin/course-sections/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function deleteCourseSection(id: number): Promise<void> {
  return apiFetch<void>(`/api/admin/course-sections/${id}`, {
    method: "DELETE",
  });
}

export function bulkCreateCourseSections(
  sections: CourseSectionFormPayload[],
): Promise<BulkCourseSectionResponse> {
  return apiFetch<BulkCourseSectionResponse>("/api/admin/course-sections/bulk", {
    method: "POST",
    body: JSON.stringify({ sections }),
  });
}

export function bulkCreateTeachingCourses(
  courses: TeachingCourseFormPayload[],
): Promise<BulkTeachingCourseResponse> {
  return apiFetch<BulkTeachingCourseResponse>("/api/admin/teaching-courses/bulk", {
    method: "POST",
    body: JSON.stringify({ courses }),
  });
}

export function fetchSemesters(): Promise<Semester[]> {
  return apiFetch<Semester[]>("/api/admin/semesters");
}
