export interface PublicHomepageStats {
  students_count: number;
  lecturers_count: number;
  subjects_count: number;
  course_sections_count: number;
  open_course_sections_count: number;
  faculties_count: number;
}

export interface PublicHomepageSemester {
  code: string;
  name: string;
  academic_year: string;
}

export interface PublicHomepageHighlight {
  code: string;
  subject_code: string;
  subject_name: string;
  lecturer_name: string;
  semester_name: string;
  capacity: number;
  enrolled_count: number;
  status: string;
  status_label: string;
  credits: number | null;
}

export interface PublicHomepageFaculty {
  id: number;
  code: string;
  name: string;
  major_count: number;
}

export interface PublicHomepageResponse {
  stats: PublicHomepageStats;
  current_semester: PublicHomepageSemester | null;
  highlights: PublicHomepageHighlight[];
  faculties: PublicHomepageFaculty[];
  updated_at: string;
}

export interface HomeStatItem {
  value: string;
  label: string;
}
