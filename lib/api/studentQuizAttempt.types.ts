export interface QuizPrepResponse {
  quiz_id: number;
  enrollment_id: number;
  title: string;
  description: string | null;
  subject_name: string;
  subject_code: string;
  chapter_title: string | null;
  duration_minutes: number;
  question_count: number;
  max_attempts: number;
  attempts_used: number;
  attempts_remaining: number;
  max_score: string;
  passing_score: string;
  is_proctored: boolean;
  quiz_status: string;
  quiz_status_label: string;
  can_start: boolean;
  block_reason: string | null;
  in_progress_attempt_id: number | null;
  rules: {
    allow_review_marking: boolean;
    autosave_answers: boolean;
    proctoring_enabled: boolean;
    violation_types: string[];
  };
}

export interface QuizAttemptSummary {
  attempt_id: number;
  attempt_number: number;
  enrollment_id: number;
  status: string;
  resumed?: boolean;
  started_at: string;
  server_now: string;
  expires_at: string;
  remaining_seconds: number;
  duration_seconds: number;
  session_id: number | null;
  violation_count: number;
  is_proctored: boolean;
  exam_room_url: string;
}

export interface QuizQuestionOption {
  id: number;
  label: string;
  text: string;
}

export interface QuizQuestion {
  id: number;
  index: number;
  text: string;
  points: string;
  question_type: "single" | "multiple";
  options: QuizQuestionOption[];
  selected_option_id: number | null;
  selected_option_ids: number[];
  is_marked_for_review: boolean;
  answered_at: string | null;
}

export interface QuizAttemptDetailResponse {
  attempt: QuizAttemptSummary;
  quiz: {
    id: number;
    title: string;
    description: string | null;
    max_score: string;
    passing_score: string;
    is_proctored: boolean;
    subject_name: string;
    subject_code: string;
  };
  timer: {
    attempt_id: number;
    status: string;
    server_now: string;
    started_at: string;
    expires_at: string;
    remaining_seconds: number;
    duration_seconds: number;
    auto_submitted?: boolean;
  };
  navigator: {
    total: number;
    answered_count: number;
    marked_count: number;
    unanswered_count: number;
  };
  questions: QuizQuestion[];
}

export interface QuizAnswerSaveResponse {
  question_id: number;
  selected_option_id: number | null;
  selected_option_ids: number[];
  is_marked_for_review: boolean;
  answered_at: string | null;
  remaining_seconds: number;
}

export interface QuizAttemptSubmitResponse {
  attempt_id: number;
  status: string;
  score: string | null;
  max_score: string | null;
  submitted_at: string | null;
  submit_type?: string;
  result_url: string;
}

export interface ProctoringViolationResponse {
  violation_id: number;
  violation_type: string;
  violation_type_label: string;
  description: string;
  detected_at: string;
  violation_count: number;
  requires_acknowledgment: boolean;
  is_flagged: boolean;
  should_lock: boolean;
  auto_submitted: boolean;
  attempt_status: string;
  remaining_seconds: number;
}

export type ViolationType =
  | "TAB_SWITCH"
  | "BLUR"
  | "MULTI_FACE"
  | "NO_FACE"
  | "KEYBOARD_ACTIVITY"
  | "CURSOR_OUT_OF_BOUNDS";
