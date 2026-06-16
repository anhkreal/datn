export type UserRole = "admin" | "lecturer" | "student";

export interface UserProfile {
  user_code: string;
  phone: string | null;
  date_of_birth: string | null;
  academic_title: string | null;
  class_name: string | null;
  career_goal: string | null;
  faculty_name: string | null;
  major_name: string | null;
  cohort_name: string | null;
  curriculum_id?: number | null;
  curriculum_name?: string | null;
}

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  full_name: string;
  role: UserRole;
  role_label?: string;
  status: string;
  status_label?: string;
  avatar_url: string | null;
  login_redirect: string;
  profile?: UserProfile | null;
}

export interface ProfileUpdatePayload {
  full_name?: string;
  phone?: string | null;
  career_goal?: string | null;
  password?: string;
}

export interface LoginResponse {
  access: string;
  refresh: string;
  user: AuthUser;
}

export interface AuthErrorResponse {
  detail: string;
  code?: string;
}
