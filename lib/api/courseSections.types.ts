export type CourseSectionStatus = "not_started" | "in_progress" | "ended" | "full";
export type HocPhanViewMode = "teaching_courses" | "course_sections";

export interface Semester {
  id: number;
  code: string;
  name: string;
  academic_year: string;
  is_current: boolean;
}

export interface TeachingCourse {
  id: number;
  subject_code: string;
  subject_name: string;
  lecturer_name: string;
  lecturer_code: string;
  title: string;
  description?: string | null;
  is_published: boolean;
  section_count: number;
  created_at: string;
}

export interface CourseSection {
  id: number;
  code: string;
  class_name?: string | null;
  subject_code: string;
  subject_name: string;
  lecturer_name: string;
  lecturer_code: string;
  semester_code: string;
  semester_name: string;
  capacity: number;
  enrolled_count: number;
  status: CourseSectionStatus;
  status_label: string;
  created_at: string;
}

export interface PaginatedResponse<T> {
  count: number;
  page: number;
  page_size: number;
  total_pages: number;
  results: T[];
}

export interface TeachingCourseFormPayload {
  subject_code: string;
  lecturer_code: string;
  title?: string;
  description?: string;
  is_published?: boolean;
}

export interface CourseSectionFormPayload {
  code: string;
  subject_code: string;
  lecturer_code: string;
  semester_code: string;
  class_name?: string;
  capacity?: number;
  status?: CourseSectionStatus;
}

export interface BulkCourseSectionResponse {
  created_count: number;
  error_count: number;
  created: CourseSection[];
  errors: Array<{
    row: number;
    code: string;
    detail: string;
    code_error: string;
  }>;
}

export interface BulkTeachingCourseResponse {
  created_count: number;
  error_count: number;
  created: TeachingCourse[];
  errors: Array<{
    row: number;
    subject_code: string;
    detail: string;
    code_error: string;
  }>;
}

export interface ListParams {
  q?: string;
  page?: number;
  page_size?: number;
}

export interface TeachingCourseListParams extends ListParams {
  is_published?: string;
}

export interface CourseSectionListParams extends ListParams {
  semester?: string;
  status?: string;
}
