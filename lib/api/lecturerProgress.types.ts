export type ProgressSort = "progress_desc" | "progress_asc" | "name_asc" | "student_code";

export interface ProgressSectionHeader {
  id: number;
  code: string;
  class_name: string | null;
  subject_code: string;
  subject_name: string;
  display_title: string;
}

export interface ProgressSummary {
  total_students: number;
  average_progress: number;
  completed_count: number;
  at_risk_count: number;
  total_materials: number;
}

export interface ScoreDistributionBucket {
  bucket: string;
  label: string;
  count: number;
}

export interface StudentProgressRow {
  enrollment_id: number;
  student_id: number;
  student_code: string;
  student_name: string;
  student_initials: string;
  class_name: string | null;
  progress_percent: number;
  final_grade: string | null;
  is_at_risk: boolean;
  is_completed: boolean;
}

export interface SectionProgressResponse {
  section: ProgressSectionHeader;
  summary: ProgressSummary;
  score_distribution: ScoreDistributionBucket[];
  count: number;
  page: number;
  page_size: number;
  total_pages: number;
  results: StudentProgressRow[];
}

export interface SectionProgressParams {
  q?: string;
  sort?: ProgressSort;
  page?: number;
  page_size?: number;
}

export interface StudentMaterialProgress {
  id: number;
  title: string;
  material_type: string;
  material_type_label: string;
  progress_percent: number;
  completion_status: string;
}

export interface StudentChapterProgress {
  id: number;
  title: string;
  progress_percent: number;
  materials: StudentMaterialProgress[];
}

export interface StudentQuizProgress {
  quiz_id: number;
  title: string;
  chapter_title: string | null;
  score: string | null;
  submitted_at: string | null;
  status: string | null;
  status_label: string;
}

export interface StudentProgressDetailResponse {
  section: {
    id: number;
    code: string;
    class_name: string | null;
    subject_code: string;
    subject_name: string;
  };
  student: {
    enrollment_id: number;
    student_id: number;
    student_code: string;
    student_name: string;
    student_initials: string;
    class_name: string | null;
    final_grade: string | null;
    progress_percent: number;
    quiz_average: string | null;
  };
  chapters: StudentChapterProgress[];
  quizzes: StudentQuizProgress[];
  class_stats: {
    min_grade: string | null;
    avg_grade: string | null;
    max_grade: string | null;
    student_grade: string | null;
  };
  ranking: {
    rank: number | null;
    total_students: number;
    percentile_top: number | null;
  };
}
