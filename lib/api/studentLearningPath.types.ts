export type LearningPathNodeStatus =
  | "completed"
  | "in_progress"
  | "available"
  | "locked"
  | "planned";

export type LearningPathEdgeType =
  | "prior_study"
  | "strict_prerequisite"
  | "corequisite";

export interface LearningPathStudent {
  major_code: string | null;
  major_name: string | null;
  cohort_label: string | null;
  faculty_name: string | null;
}

export interface LearningPathCurriculum {
  id: number;
  framework_code: string;
  program_name: string;
  specialization?: string | null;
  display_name: string;
  major_code: string;
  major_name: string;
  faculty_name: string;
  total_credits: string;
  total_semesters: number;
  start_year: number;
  end_year: number;
  cohort_label: string;
  status: string;
}

export interface LearningPathSummary {
  total_subjects: number;
  completed_count: number;
  in_progress_count: number;
  available_count: number;
  locked_count: number;
  total_credits: string;
  earned_credits: string;
  progress_percent: number;
}

export interface LearningPathGraphNode {
  id: string;
  curriculum_subject_id: number;
  label: string;
  title: string;
  semester_number: number;
  credits: string;
  symbol?: string | null;
  status: LearningPathNodeStatus;
  status_label: string;
  prior_study_ids: string[];
  strict_prerequisite_ids: string[];
  corequisite_ids: string[];
  enrollment_id: number | null;
  final_grade: string | null;
  pass_status: string | null;
}

export interface LearningPathGraphEdge {
  id: string;
  source: string;
  target: string;
  relation_type: LearningPathEdgeType;
  relation_label: string;
}

export interface LearningPathGraph {
  nodes: LearningPathGraphNode[];
  edges: LearningPathGraphEdge[];
  semesters: number[];
}

export interface StudentLearningPathResponse {
  student: LearningPathStudent;
  curriculum: LearningPathCurriculum;
  summary: LearningPathSummary;
  graph: LearningPathGraph;
}
