export interface Faculty {
  id: number;
  code: string;
  name: string;
  description?: string | null;
  is_active: boolean;
  major_count: number;
  created_at: string;
}

export interface FacultyListResponse {
  count: number;
  page: number;
  page_size: number;
  total_pages: number;
  results: Faculty[];
}

export interface FacultyFormPayload {
  code: string;
  name: string;
  description?: string;
  is_active?: boolean;
}

export interface BulkFacultyResponse {
  created_count: number;
  error_count: number;
  created: Faculty[];
  errors: Array<{
    row: number;
    code: string;
    detail: string;
    code_error: string;
  }>;
}

export interface FacultyListParams {
  q?: string;
  is_active?: string;
  page?: number;
  page_size?: number;
}
