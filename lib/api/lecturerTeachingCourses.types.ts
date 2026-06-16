export interface LecturerTeachingCourse {
  id: number;
  subject_code: string;
  subject_name: string;
  title: string;
  display_title: string;
  description?: string | null;
  is_published: boolean;
  published_label: string;
  lecturer_name: string;
  lecturer_code: string;
  section_count: number;
  chapter_count: number;
  material_count: number;
  quiz_count: number;
  created_at: string;
  updated_at: string;
}

export interface LecturerMaterialItem {
  id: number;
  title: string;
  item_number: string;
  material_type: string;
  file_name: string | null;
  file_size_bytes: number;
  file_size_label: string;
  mime_type: string | null;
  duration_seconds: number | null;
  duration_label: string | null;
  is_published: boolean;
  created_at: string;
  download_url: string;
}

export interface LecturerChapterQuiz {
  id: number;
  title: string;
  total_questions: number;
  bank_question_count: number;
  exam_question_count: number;
  duration_minutes: number;
  status: string;
  status_label: string;
  is_proctored: boolean;
}

export interface LecturerChapterDetail {
  id: number;
  title: string;
  description?: string | null;
  sort_order: number;
  max_questions: number;
  is_published: boolean;
  material_count: number;
  quiz_count: number;
  documents: LecturerMaterialItem[];
  videos: LecturerMaterialItem[];
  quiz: LecturerChapterQuiz | null;
}

export interface LecturerTeachingCourseListParams {
  q?: string;
  published?: string;
  page?: number;
  page_size?: number;
}

export interface LecturerTeachingCourseListResponse {
  count: number;
  page: number;
  page_size: number;
  total_pages: number;
  results: LecturerTeachingCourse[];
}

export interface LecturerTeachingCourseDetailResponse {
  course: LecturerTeachingCourse;
  semester_label: string | null;
  chapters: LecturerChapterDetail[];
}

export type LecturerTeachingCourseExportParams = Pick<
  LecturerTeachingCourseListParams,
  "q" | "published"
>;
