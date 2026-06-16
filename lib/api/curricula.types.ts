export type CurriculumStatus = "active" | "deprecated";

export interface Curriculum {
  id: number;
  framework_code: string;
  program_name: string;
  specialization?: string | null;
  display_name: string;
  major_code: string;
  major_name: string;
  faculty_code: string;
  faculty_name: string;
  total_credits: string;
  training_language: string;
  total_semesters: number;
  start_semester: number;
  start_year: number;
  end_semester: number;
  end_year: number;
  cohort_label: string;
  status: CurriculumStatus;
  status_label: string;
  subject_count: number;
  source_file_name?: string | null;
  created_at: string;
  updated_at: string;
}

export interface CurriculumStats {
  total_subjects: number;
  active_students: number;
  expiring_frameworks: number;
}

export interface CurriculumFormPayload {
  major_code: string;
  faculty_name?: string;
  faculty_code?: string;
  program_name: string;
  specialization?: string;
  framework_code: string;
  total_credits: number | string;
  training_language?: string;
  total_semesters: number;
  start_semester: number;
  start_year: number;
  end_semester: number;
  end_year: number;
  status?: CurriculumStatus;
  source_file_name?: string;
  file_stt?: number;
}

export interface CurriculumSubjectPayload {
  sort_order: number;
  semester_number: number;
  subject_name: string;
  subject_code: string;
  credits: number | string;
  symbol?: string;
  prior_study_ids?: string;
  corequisite_ids?: string;
  strict_prerequisite_ids?: string;
}

export interface CurriculumMetadataPayload {
  file_stt?: number | null;
  major_code: string;
  major_name?: string;
  faculty_name?: string;
  faculty_code?: string;
  program_name: string;
  specialization?: string;
  framework_code: string;
  total_credits: number | string;
  training_language?: string;
  total_semesters: number;
  start_semester: number;
  start_year: number;
  end_semester: number;
  end_year: number;
  status?: CurriculumStatus;
  source_file_name?: string;
}

export interface CurriculumListParams {
  q?: string;
  major?: string;
  start_year?: string;
  status?: string;
  page?: number;
  page_size?: number;
}

export interface CurriculumListResponse {
  count: number;
  page: number;
  page_size: number;
  total_pages: number;
  results: Curriculum[];
}

export interface BulkCurriculumImportResponse {
  created_count: number;
  subject_count: number;
  warning_count?: number;
  warnings?: string[];
  created: Curriculum;
}

export interface BulkCurriculumSubjectsImportResponse {
  subject_count: number;
  warning_count?: number;
  warnings?: string[];
  curriculum: Curriculum;
}

export interface MajorOption {
  id: number;
  code: string;
  name: string;
  faculty_id: number;
  faculty_name: string;
}

export interface CohortOption {
  id: number;
  year: number;
  name: string;
  start_year: number;
  end_year?: number | null;
}

export interface CurriculumSubjectDetail {
  id: number;
  sort_order: number;
  semester_number: number;
  subject_code: string;
  subject_name: string;
  symbol?: string | null;
  credits: string;
  prior_study_ids: string[];
  strict_prerequisite_ids: string[];
  corequisite_ids: string[];
}
