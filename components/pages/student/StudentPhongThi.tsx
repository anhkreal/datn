"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Button } from "@/components/ui/Button";
import { ToastStack } from "@/components/ui/ToastStack";
import { ExamModalOverlay } from "@/components/pages/student/ExamModalOverlay";
import { useToast } from "@/hooks/useToast";
import {
  acknowledgeProctoringViolation,
  fetchQuizAttempt,
  fetchQuizAttemptTimer,
  logProctoringViolation,
  reportQuizQuestion,
  saveQuizAnswer,
  submitQuizAttempt,
} from "@/lib/api/studentQuizAttempt";
import type {
  ProctoringViolationResponse,
  QuizAttemptDetailResponse,
  QuizQuestion,
  ViolationType,
} from "@/lib/api/studentQuizAttempt.types";
import { isExamPopupWindow } from "@/lib/examWindow";
import { useExamRoom } from "@/lib/examRoomContext";

function getQuestionType(question: QuizQuestion): "single" | "multiple" {
  return question.question_type ?? "single";
}

function isQuestionAnswered(question: QuizQuestion): boolean {
  return (
    (question.selected_option_ids?.length ?? 0) > 0 || Boolean(question.selected_option_id)
  );
}

function getSelectedOptionIds(question: QuizQuestion): number[] {
  if (question.selected_option_ids?.length) {
    return question.selected_option_ids;
  }
  return question.selected_option_id ? [question.selected_option_id] : [];
}

function formatTimer(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function LegendDot({ className, label }: { className: string; label: string }) {
  return (
    <div className="flex items-center gap-base">
      <div className={`h-4 w-4 shrink-0 rounded ${className}`} />
      <span>{label}</span>
    </div>
  );
}

function useServerSyncedTimer(
  attemptId: number | null,
  initialRemaining: number,
  onExpired: () => void,
  enabled: boolean,
) {
  const [remaining, setRemaining] = useState(0);
  const anchorRef = useRef({ fetchedAt: Date.now(), remaining: 0 });
  const expiredRef = useRef(false);
  const onExpiredRef = useRef(onExpired);
  onExpiredRef.current = onExpired;

  useEffect(() => {
    expiredRef.current = false;
  }, [attemptId]);

  useEffect(() => {
    if (!enabled || !attemptId || initialRemaining <= 0) return;
    anchorRef.current = { fetchedAt: Date.now(), remaining: initialRemaining };
    setRemaining(initialRemaining);
  }, [attemptId, initialRemaining, enabled]);

  useEffect(() => {
    if (!enabled || !attemptId) return;

    const interval = window.setInterval(() => {
      const elapsed = (Date.now() - anchorRef.current.fetchedAt) / 1000;
      const next = Math.max(0, Math.floor(anchorRef.current.remaining - elapsed));
      setRemaining(next);
      if (next <= 0 && !expiredRef.current) {
        expiredRef.current = true;
        onExpiredRef.current();
      }
    }, 1000);
    return () => window.clearInterval(interval);
  }, [attemptId, enabled]);

  useEffect(() => {
    if (!enabled || !attemptId) return;

    const sync = window.setInterval(() => {
      void fetchQuizAttemptTimer(attemptId)
        .then((timer) => {
          if (timer.auto_submitted || timer.remaining_seconds <= 0) {
            if (!expiredRef.current) {
              expiredRef.current = true;
              onExpiredRef.current();
            }
            return;
          }
          anchorRef.current = {
            fetchedAt: Date.now(),
            remaining: timer.remaining_seconds,
          };
          setRemaining(timer.remaining_seconds);
        })
        .catch(() => undefined);
    }, 20000);
    return () => window.clearInterval(sync);
  }, [attemptId, enabled]);

  if (!enabled) return initialRemaining > 0 ? initialRemaining : 0;
  return remaining;
}

export function StudentPhongThiContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toasts, showError, showSuccess, dismiss } = useToast();
  const { setRemainingSeconds } = useExamRoom();
  const examContainerRef = useRef<HTMLDivElement>(null);

  const attemptId = Number(searchParams.get("attempt_id") ?? "");

  const [data, setData] = useState<QuizAttemptDetailResponse | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [violationAlert, setViolationAlert] = useState<ProctoringViolationResponse | null>(null);
  const [reportReason, setReportReason] = useState("");
  const [showReportModal, setShowReportModal] = useState(false);
  const [proctoringReady, setProctoringReady] = useState(false);

  const violationCooldownRef = useRef<Map<string, number>>(new Map());
  const submitLockRef = useRef(false);
  const enrollmentIdRef = useRef<number | null>(null);

  const redirectAfterSubmit = useCallback(
    (resultUrl: string) => {
      if (isExamPopupWindow()) {
        window.opener?.location?.assign(resultUrl);
        window.close();
        if (!window.closed) {
          window.location.assign(resultUrl);
        }
        return;
      }
      router.push(resultUrl);
    },
    [router],
  );

  const handleAttemptClosed = useCallback(
    (message: string) => {
      showError(message);
      const enrollmentId = enrollmentIdRef.current;
      const target = enrollmentId
        ? `/hoc-vien/ket-qua?enrollment_id=${enrollmentId}`
        : "/hoc-vien/ket-qua";
      redirectAfterSubmit(target);
    },
    [redirectAfterSubmit, showError],
  );

  const loadAttempt = useCallback(async () => {
    if (!attemptId) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const response = await fetchQuizAttempt(attemptId);
      enrollmentIdRef.current = response.attempt.enrollment_id;
      setData(response);
      setCurrentIndex(0);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Không thể tải phiên làm bài.";
      if (message.toLowerCase().includes("kết thúc") || message.toLowerCase().includes("hết thời gian")) {
        handleAttemptClosed(message);
      } else {
        showError(message);
      }
    } finally {
      setIsLoading(false);
    }
  }, [attemptId, showError, handleAttemptClosed]);

  useEffect(() => {
    void loadAttempt();
  }, [loadAttempt]);

  useEffect(() => {
    if (!data) return;
    setProctoringReady(false);
    const timeout = window.setTimeout(() => setProctoringReady(true), 2500);
    return () => window.clearTimeout(timeout);
  }, [data?.attempt.attempt_id]);

  const handleExpired = useCallback(async () => {
    if (!attemptId || submitLockRef.current) return;
    submitLockRef.current = true;
    setIsSubmitting(true);
    try {
      const result = await submitQuizAttempt(attemptId, "auto");
      redirectAfterSubmit(result.result_url);
    } catch (err) {
      showError(err instanceof Error ? err.message : "Không thể tự động nộp bài.");
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  }, [attemptId, redirectAfterSubmit, showError]);

  const timerEnabled = !isLoading && Boolean(data) && (data?.timer.remaining_seconds ?? 0) > 0;

  const remainingSeconds = useServerSyncedTimer(
    attemptId || null,
    data?.timer.remaining_seconds ?? 0,
    () => void handleExpired(),
    timerEnabled,
  );

  useEffect(() => {
    if (timerEnabled) {
      setRemainingSeconds(remainingSeconds);
      return;
    }
    setRemainingSeconds(data?.timer.remaining_seconds ?? null);
  }, [remainingSeconds, timerEnabled, data?.timer.remaining_seconds, setRemainingSeconds]);

  useEffect(() => {
    return () => setRemainingSeconds(null);
  }, [setRemainingSeconds]);

  const currentQuestion = data?.questions[currentIndex] ?? null;

  const unansweredIds = useMemo(() => {
    if (!data) return [];
    return data.questions.filter((q) => !isQuestionAnswered(q)).map((q) => q.index);
  }, [data]);

  const updateQuestionLocal = useCallback((questionId: number, patch: Partial<QuizQuestion>) => {
    setData((current) => {
      if (!current) return current;
      const questions = current.questions.map((question) =>
        question.id === questionId ? { ...question, ...patch } : question,
      );
      return {
        ...current,
        questions,
        navigator: {
          total: questions.length,
          answered_count: questions.filter((question) => isQuestionAnswered(question)).length,
          marked_count: questions.filter((question) => question.is_marked_for_review).length,
          unanswered_count: questions.filter((question) => !isQuestionAnswered(question)).length,
        },
      };
    });
  }, []);

  const handleSelectOption = async (question: QuizQuestion, optionId: number) => {
    if (!attemptId || submitLockRef.current) return;

    if (getQuestionType(question) === "multiple") {
      const current = new Set(getSelectedOptionIds(question));
      if (current.has(optionId)) {
        current.delete(optionId);
      } else {
        current.add(optionId);
      }
      const nextIds = [...current].sort((a, b) => a - b);
      updateQuestionLocal(question.id, {
        selected_option_ids: nextIds,
        selected_option_id: nextIds[0] ?? null,
      });
      try {
        await saveQuizAnswer(attemptId, question.id, { selected_option_id: optionId });
      } catch (err) {
        const message = err instanceof Error ? err.message : "Không thể lưu câu trả lời.";
        if (message.toLowerCase().includes("kết thúc") || message.toLowerCase().includes("hết thời gian")) {
          handleAttemptClosed(message);
          return;
        }
        showError(message);
      }
      return;
    }

    updateQuestionLocal(question.id, {
      selected_option_id: optionId,
      selected_option_ids: [optionId],
    });
    try {
      await saveQuizAnswer(attemptId, question.id, { selected_option_id: optionId });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Không thể lưu câu trả lời.";
      if (message.toLowerCase().includes("kết thúc") || message.toLowerCase().includes("hết thời gian")) {
        handleAttemptClosed(message);
        return;
      }
      showError(message);
    }
  };

  const handleToggleReview = async (question: QuizQuestion) => {
    if (!attemptId || submitLockRef.current) return;
    const next = !question.is_marked_for_review;
    updateQuestionLocal(question.id, { is_marked_for_review: next });
    try {
      await saveQuizAnswer(attemptId, question.id, { is_marked_for_review: next });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Không thể cập nhật đánh dấu.";
      if (message.toLowerCase().includes("kết thúc") || message.toLowerCase().includes("hết thời gian")) {
        handleAttemptClosed(message);
        return;
      }
      showError(message);
    }
  };

  const logViolation = useCallback(
    async (violationType: ViolationType, description: string) => {
      if (!attemptId || !data?.quiz.is_proctored || !proctoringReady || submitLockRef.current) return;
      const now = Date.now();
      const last = violationCooldownRef.current.get(violationType) ?? 0;
      if (now - last < 4000) return;
      violationCooldownRef.current.set(violationType, now);

      try {
        const response = await logProctoringViolation(attemptId, {
          violation_type: violationType,
          description,
          metadata: { client_ts: new Date().toISOString() },
        });
        setViolationAlert(response);
        if (response.auto_submitted) {
          redirectAfterSubmit("/hoc-vien/ket-qua");
        }
      } catch {
        // Ignore duplicate or finished attempt errors during proctoring.
      }
    },
    [attemptId, data, proctoringReady, redirectAfterSubmit],
  );

  useEffect(() => {
    if (!data?.quiz.is_proctored || !proctoringReady) return;

    const onVisibility = () => {
      if (document.hidden) {
        void logViolation("TAB_SWITCH", "Chuyển tab hoặc ẩn cửa sổ trình duyệt");
      }
    };
    const onBlur = () => {
      void logViolation("BLUR", "Mất focus khỏi cửa sổ làm bài");
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.key === "F12") {
        void logViolation("KEYBOARD_ACTIVITY", `Phím tắt: ${event.key}`);
      }
    };
    const container = examContainerRef.current;
    const onMouseLeave = () => {
      void logViolation("CURSOR_OUT_OF_BOUNDS", "Con trỏ chuột rời khỏi vùng thi");
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("blur", onBlur);
    window.addEventListener("keydown", onKeyDown);
    container?.addEventListener("mouseleave", onMouseLeave);

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("keydown", onKeyDown);
      container?.removeEventListener("mouseleave", onMouseLeave);
    };
  }, [data?.quiz.is_proctored, logViolation, proctoringReady]);

  const handleSubmit = async () => {
    if (!attemptId || submitLockRef.current) return;
    submitLockRef.current = true;
    setIsSubmitting(true);
    try {
      const result = await submitQuizAttempt(attemptId, "manual");
      setShowSubmitModal(false);
      showSuccess("Đã nộp bài kiểm tra.");
      redirectAfterSubmit(result.result_url);
    } catch (err) {
      showError(err instanceof Error ? err.message : "Không thể nộp bài.");
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleReportQuestion = async () => {
    if (!attemptId || !currentQuestion || !reportReason.trim()) return;
    try {
      await reportQuizQuestion(attemptId, currentQuestion.id, reportReason.trim());
      setShowReportModal(false);
      setReportReason("");
      showSuccess("Đã gửi báo cáo câu hỏi.");
    } catch (err) {
      showError(err instanceof Error ? err.message : "Không thể gửi báo cáo.");
    }
  };

  const dismissViolation = async () => {
    if (violationAlert && attemptId) {
      try {
        await acknowledgeProctoringViolation(attemptId, violationAlert.violation_id);
      } catch {
        // Non-blocking.
      }
    }
    setViolationAlert(null);
  };

  if (!attemptId) {
    return (
      <div className="page-content p-lg">
        <p className="text-on-surface-variant">
          Thiếu `attempt_id`. Vui lòng bắt đầu bài kiểm tra từ trang chuẩn bị.
        </p>
        <Link href="/hoc-vien/khoa-hoc" className="mt-md inline-block text-primary hover:underline">
          Quay lại khóa học
        </Link>
      </div>
    );
  }

  if (isLoading) {
    return <p className="p-lg text-on-surface-variant">Đang tải đề thi...</p>;
  }

  if (!data || !currentQuestion) {
    return (
      <div className="page-content p-lg">
        <p className="text-on-surface-variant">Không thể tải phiên làm bài.</p>
        <button
          type="button"
          className="mt-md text-primary hover:underline"
          onClick={() => void loadAttempt()}
        >
          Thử lại
        </button>
      </div>
    );
  }

  return (
    <div className="px-sm pb-sm sm:px-md">
      <ToastStack toasts={toasts} onDismiss={dismiss} />

      <div
        ref={examContainerRef}
        className="mx-auto flex h-[calc(100dvh-4rem)] min-h-[480px] w-full max-w-[1600px] min-w-0 flex-col overflow-hidden rounded-lg border-2 border-[#D32F2F] bg-surface-container-lowest lg:flex-row"
      >
        <section className="flex h-full min-h-0 min-w-0 flex-1 flex-col bg-surface-container-lowest">
          <div className="shrink-0 border-b border-outline-variant bg-surface-container-low px-lg py-md sm:px-xl">
            <p className="truncate font-body-sm text-body-sm text-on-surface-variant">
              Bài kiểm tra: {data.quiz.title} · {data.quiz.subject_name}
            </p>
          </div>

          <div className="min-h-0 flex-1 space-y-lg overflow-y-auto px-lg py-lg sm:px-xl sm:space-y-xl">
            <div className="space-y-md">
              <div className="flex flex-col gap-md sm:flex-row sm:items-start sm:justify-between">
                <span className="font-headline-sm text-headline-sm font-bold text-primary">
                  Câu hỏi {currentQuestion.index}:
                </span>
                <div className="flex flex-wrap items-center gap-sm sm:gap-md">
                  <button
                    type="button"
                    className={`flex items-center gap-xs font-label-md text-label-md transition-colors ${
                      currentQuestion.is_marked_for_review
                        ? "text-primary"
                        : "text-outline hover:text-primary"
                    }`}
                    onClick={() => void handleToggleReview(currentQuestion)}
                  >
                    <span className="material-symbols-outlined text-[18px]">bookmark</span>
                    {currentQuestion.is_marked_for_review ? "Đã đánh dấu" : "Đánh dấu câu hỏi"}
                  </button>
                  <button
                    type="button"
                    className="flex items-center gap-xs font-label-md text-label-md text-[#D32F2F] hover:underline"
                    onClick={() => setShowReportModal(true)}
                  >
                    <span className="material-symbols-outlined text-[16px]">report</span>
                    Báo cáo câu hỏi
                  </button>
                </div>
              </div>

              <p className="font-body-lg text-body-lg leading-relaxed text-on-surface">
                {currentQuestion.text}
              </p>
              {getQuestionType(currentQuestion) === "multiple" ? (
                <p className="mt-sm font-body-sm text-body-sm text-on-surface-variant">
                  Câu hỏi nhiều đáp án — chọn tất cả phương án đúng.
                </p>
              ) : null}

              <div className="mt-md grid gap-base">
                {currentQuestion.options.map((option) => {
                  const selected = getSelectedOptionIds(currentQuestion).includes(option.id);
                  const inputType = getQuestionType(currentQuestion) === "multiple" ? "checkbox" : "radio";
                  return (
                    <label
                      key={option.id}
                      className={`flex cursor-pointer items-center rounded-lg border p-md transition-all hover:bg-surface-container ${
                        selected
                          ? "border-primary bg-primary-container/10"
                          : "border-outline-variant"
                      }`}
                    >
                      <input
                        type={inputType}
                        className="hidden"
                        name={`question-${currentQuestion.id}`}
                        checked={selected}
                        onChange={() => void handleSelectOption(currentQuestion, option.id)}
                      />
                      <span
                        className={`mr-md flex h-6 w-6 items-center justify-center rounded-full border-2 font-bold ${
                          selected
                            ? "border-primary text-primary"
                            : "border-outline text-outline"
                        }`}
                      >
                        {option.label}
                      </span>
                      <span className="font-body-md text-body-md">{option.text}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-between gap-md pt-md">
              <Button
                type="button"
                disabled={currentIndex === 0}
                className="rounded-lg border border-outline-variant px-md py-sm disabled:opacity-40"
                onClick={() => setCurrentIndex((value) => Math.max(0, value - 1))}
              >
                Câu trước
              </Button>
              <Button
                type="button"
                disabled={currentIndex >= data.questions.length - 1}
                className="rounded-lg border border-outline-variant px-md py-sm disabled:opacity-40"
                onClick={() =>
                  setCurrentIndex((value) => Math.min(data.questions.length - 1, value + 1))
                }
              >
                Câu sau
              </Button>
            </div>
          </div>
        </section>

        <aside className="flex h-auto max-h-[40vh] w-full shrink-0 flex-col border-t border-outline-variant bg-surface-container-lowest lg:h-full lg:max-h-none lg:w-72 lg:border-l lg:border-t-0 xl:w-80">
          <div className="shrink-0 border-b border-outline-variant bg-surface-container-low p-md text-center sm:p-lg">
            <div className="flex items-center justify-center gap-xs font-headline-sm text-headline-sm text-[#D32F2F]">
              <span className="material-symbols-outlined shrink-0">schedule</span>
              <span className="font-bold whitespace-nowrap">
                Còn lại: {formatTimer(remainingSeconds)}
              </span>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-md sm:p-lg">
            <h3 className="mb-md font-headline-sm text-headline-sm text-primary">
              Danh sách câu hỏi
            </h3>
            <div className="grid grid-cols-4 gap-sm sm:grid-cols-5">
              {data.questions.map((question, index) => {
                const answered = isQuestionAnswered(question);
                const isCurrent = index === currentIndex;
                const marked = question.is_marked_for_review;
                return (
                  <button
                    key={question.id}
                    type="button"
                    onClick={() => setCurrentIndex(index)}
                    className={`flex h-10 w-10 items-center justify-center rounded font-bold transition-colors ${
                      isCurrent
                        ? "border-4 border-primary-container bg-primary text-on-primary"
                        : answered
                          ? "border border-primary bg-primary text-on-primary"
                          : "border border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:border-primary"
                    } ${marked ? "ring-2 ring-orange-500" : ""}`}
                  >
                    {question.index}
                  </button>
                );
              })}
            </div>

            <div className="mt-lg space-y-base text-body-sm">
              <LegendDot className="bg-primary" label="Đã trả lời" />
              <LegendDot className="border border-outline-variant bg-surface-container-lowest" label="Chưa trả lời" />
              <LegendDot className="border-2 border-primary bg-surface-container-lowest" label="Đang xem" />
              <LegendDot className="ring-2 ring-orange-500 bg-surface-container-lowest" label="Đã đánh dấu" />
            </div>
          </div>

          <div className="shrink-0 border-t border-outline-variant p-md sm:p-lg">
            <Button
              type="button"
              className="w-full rounded-lg bg-primary py-md text-label-md font-bold uppercase text-on-primary shadow-md transition-all hover:bg-primary/90 active:scale-[0.98]"
              onClick={() => setShowSubmitModal(true)}
            >
              Nộp bài kiểm tra
            </Button>
            <p className="mt-sm text-center text-xs text-on-surface-variant">
              Tự động nộp bài khi hết thời gian
            </p>
          </div>
        </aside>
      </div>

      {showSubmitModal && (
        <ExamModalOverlay
          ariaLabelledBy="submit-modal-title"
          onBackdropClick={() => !isSubmitting && setShowSubmitModal(false)}
        >
          <div className="flex items-start gap-md">
            <span className="material-symbols-outlined shrink-0 text-4xl text-primary">fact_check</span>
            <div className="min-w-0 flex-1">
              <h2
                id="submit-modal-title"
                className="font-headline-sm text-headline-sm font-bold text-primary"
              >
                Xác nhận nộp bài kiểm tra
              </h2>
              <p className="mt-md text-body-lg font-semibold text-on-surface">
                Bạn đã hoàn thành {data.navigator.answered_count}/{data.navigator.total} câu hỏi.
              </p>
              <div className="mt-md rounded-lg border border-error/20 bg-error-container/20 p-md">
                <p className="text-body-sm leading-relaxed text-on-surface">
                  Sau khi nộp bài, bạn <strong>không thể</strong> thay đổi câu trả lời. Hãy kiểm
                  tra lại các câu đã đánh dấu trước khi xác nhận.
                </p>
              </div>
              {unansweredIds.length > 0 && (
                <div className="mt-md rounded-lg bg-surface-container p-md">
                  <p className="text-body-sm text-on-surface-variant">
                    Câu chưa trả lời:{" "}
                    <span className="font-bold text-error">{unansweredIds.join(", ")}</span>
                  </p>
                </div>
              )}
            </div>
          </div>
          <div className="mt-xl flex flex-col gap-sm sm:flex-row">
            <Button
              type="button"
              className="flex-1 rounded-lg border border-outline px-md py-3 font-semibold text-on-surface-variant"
              onClick={() => setShowSubmitModal(false)}
              disabled={isSubmitting}
            >
              Tiếp tục làm bài
            </Button>
            <Button
              type="button"
              className="flex-1 rounded-lg bg-primary px-md py-3 font-bold text-on-primary"
              onClick={() => void handleSubmit()}
              disabled={isSubmitting}
            >
              {isSubmitting ? "Đang nộp..." : "Xác nhận nộp bài"}
            </Button>
          </div>
        </ExamModalOverlay>
      )}

      {violationAlert && (
        <ExamModalOverlay
          ariaLabelledBy="violation-alert-title"
          panelClassName="border-error/40"
          role="alertdialog"
          zIndexClass="z-[210]"
        >
          <div className="flex items-start gap-md">
            <span className="material-symbols-outlined shrink-0 text-4xl text-error">warning</span>
            <div className="min-w-0 flex-1">
              <h3
                id="violation-alert-title"
                className="font-headline-sm text-headline-sm font-bold leading-snug text-error"
              >
                Cảnh báo vi phạm quy chế thi
              </h3>
              <p className="mt-sm text-body-md font-semibold text-on-surface">
                {violationAlert.violation_type_label}
              </p>
              <p className="mt-sm text-body-sm leading-relaxed text-on-surface-variant">
                {violationAlert.description}
              </p>
              <p className="mt-md rounded-lg bg-error-container/30 px-md py-sm text-body-sm text-on-surface">
                Tổng số vi phạm trong phiên:{" "}
                <span className="font-bold text-error">{violationAlert.violation_count}</span>
                {violationAlert.is_flagged && (
                  <span className="ml-sm font-medium text-error">
                    · Phiên đã được đánh dấu cần xem xét
                  </span>
                )}
              </p>
            </div>
          </div>
          <Button
            type="button"
            className="mt-xl w-full rounded-lg bg-primary py-3 font-bold text-on-primary"
            onClick={() => void dismissViolation()}
          >
            Tôi đã hiểu và tiếp tục làm bài
          </Button>
        </ExamModalOverlay>
      )}

      {showReportModal && (
        <ExamModalOverlay
          ariaLabelledBy="report-modal-title"
          onBackdropClick={() => setShowReportModal(false)}
        >
          <div className="flex items-start gap-md">
            <span className="material-symbols-outlined shrink-0 text-3xl text-primary">report</span>
            <div className="min-w-0 flex-1">
              <h3
                id="report-modal-title"
                className="font-headline-sm text-headline-sm font-bold text-primary"
              >
                Báo cáo câu hỏi
              </h3>
              <p className="mt-xs text-body-sm text-on-surface-variant">
                Câu {currentQuestion.index}: mô tả lỗi chính tả, đáp án sai hoặc nội dung không rõ.
              </p>
              <textarea
                className="mt-md box-border w-full min-h-[120px] resize-y rounded-lg border border-outline-variant bg-surface-container-lowest p-md text-body-sm text-on-surface"
                rows={5}
                placeholder="Mô tả lỗi nội dung câu hỏi..."
                value={reportReason}
                onChange={(event) => setReportReason(event.target.value)}
              />
            </div>
          </div>
          <div className="mt-lg flex flex-col gap-sm sm:flex-row">
            <Button
              type="button"
              className="flex-1 rounded-lg border border-outline px-md py-3"
              onClick={() => setShowReportModal(false)}
            >
              Hủy
            </Button>
            <Button
              type="button"
              className="flex-1 rounded-lg bg-primary px-md py-3 font-bold text-on-primary"
              onClick={() => void handleReportQuestion()}
            >
              Gửi báo cáo
            </Button>
          </div>
        </ExamModalOverlay>
      )}
    </div>
  );
}
