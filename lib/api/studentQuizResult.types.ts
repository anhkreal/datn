export interface QuizAttemptResultAttempt {
  id: number;
  quiz_id: number;
  quiz_title: string;
  subject_code: string;
  subject_name: string;
  section_code: string;
  enrollment_id: number;
  status: string;
  status_label: string;
  submitted_at: string | null;
  submitted_at_label: string | null;
  score: string | null;
  max_score: string | null;
  score_label: string | null;
  passing_score: string | null;
  is_passed: boolean | null;
}

export interface QuizAttemptDifficultySummary {
  level: "easy" | "medium" | "hard";
  label: string;
  total: number;
  correct: number;
  incorrect: number;
  unanswered: number;
}

export interface QuizAttemptResultTotals {
  total_questions: number;
  correct_count: number;
  incorrect_count: number;
  unanswered_count: number;
}

export interface QuizAttemptViolation {
  id: number;
  index: number;
  violation_type: string;
  violation_type_label: string;
  description: string;
  detected_at: string;
  detected_at_label: string | null;
}

export interface QuizAttemptProctoringSummary {
  violation_count: number;
  is_flagged: boolean;
  is_proctored: boolean;
  violations: QuizAttemptViolation[];
}

export interface QuizAttemptScoreDistributionBucket {
  bucket: string;
  label: string;
  count: number;
  is_student_bucket: boolean;
}

export interface QuizAttemptClassStats {
  submitted_count: number;
  average_score: string | null;
}

export interface QuizAttemptStudentScore {
  normalized: number | null;
  bucket: string;
  bucket_label: string;
}

export interface QuizAttemptResultResponse {
  attempt: QuizAttemptResultAttempt;
  difficulty_summary: QuizAttemptDifficultySummary[];
  totals: QuizAttemptResultTotals;
  proctoring: QuizAttemptProctoringSummary;
  score_distribution: QuizAttemptScoreDistributionBucket[];
  class_stats: QuizAttemptClassStats;
  student_score: QuizAttemptStudentScore;
}
