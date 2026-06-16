import type {
  ProctoringViolation,
  ProctoringViolationListParams,
  ProctoringViolationListResponse,
  ViolationTypeOption,
} from "@/lib/api/proctoringReports.types";

export type ViolationSeverity = "high" | "medium" | "low";

export interface LecturerProctoringViolation extends ProctoringViolation {
  severity: ViolationSeverity;
  severity_label: string;
  student_initials: string;
  course_section: ProctoringViolation["course_section"] & {
    display_title: string;
  };
}

export interface LecturerProctoringTrendPoint {
  label: string;
  count: number;
}

export interface LecturerProctoringTypeBreakdown {
  violation_type: string;
  label: string;
  count: number;
  percentage: number;
}

export interface LecturerProctoringStats {
  total_violations: number;
  recent_violations_24h: number;
  recent_change_percent: number;
  reviewed_count: number;
  pending_count: number;
  trend: LecturerProctoringTrendPoint[];
  type_breakdown: LecturerProctoringTypeBreakdown[];
  generated_at: string;
}

export interface LecturerProctoringListParams extends ProctoringViolationListParams {
  severity?: ViolationSeverity | "all";
  section_id?: number;
  is_reviewed?: boolean | "all";
}

export interface LecturerProctoringListResponse extends Omit<ProctoringViolationListResponse, "results"> {
  results: LecturerProctoringViolation[];
}
