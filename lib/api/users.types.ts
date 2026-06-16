export type UserRole = "admin" | "lecturer" | "student";
export type AccountStatus = "active" | "locked";

export interface UserProfile {
  user_code: string;
  phone?: string | null;
  date_of_birth?: string | null;
  academic_title?: string | null;
  class_name?: string | null;
  career_goal?: string | null;
  faculty_id?: number | null;
  major_id?: number | null;
  cohort_id?: number | null;
  curriculum_id?: number | null;
  curriculum_name?: string | null;
  faculty_code?: string | null;
  major_code?: string | null;
  cohort_year?: string | null;
  framework_code?: string | null;
}

export interface AdminUser {
  id: number;
  username: string;
  email: string;
  full_name: string;
  role: UserRole;
  role_label: string;
  status: AccountStatus;
  status_label: string;
  user_code: string;
  profile?: UserProfile | null;
  created_at: string;
}

export interface UserListResponse {
  count: number;
  page: number;
  page_size: number;
  total_pages: number;
  results: AdminUser[];
}

export interface UserFormPayload {
  username?: string;
  email: string;
  full_name: string;
  password?: string;
  role: UserRole;
  status?: AccountStatus;
  avatar_url?: string;
  profile?: Partial<UserProfile>;
}

export interface BulkCreateResponse {
  created_count: number;
  error_count: number;
  created: AdminUser[];
  errors: Array<{
    row: number;
    username: string;
    detail: string;
    code: string;
  }>;
}

export interface UserListParams {
  q?: string;
  role?: string;
  status?: string;
  page?: number;
  page_size?: number;
}
