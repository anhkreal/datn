"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/Button";
import { fetchQuizAttemptResult } from "@/lib/api/studentQuizResult";
import type {
  QuizAttemptResultResponse,
  QuizAttemptScoreDistributionBucket,
} from "@/lib/api/studentQuizResult.types";

interface QuizAttemptDetailModalProps {
  attemptId: number | null;
  onClose: () => void;
}

function distributionBarClass(bucket: QuizAttemptScoreDistributionBucket): string {
  if (bucket.is_student_bucket) {
    return "bg-primary ring-2 ring-primary/40 ring-offset-2";
  }
  return "bg-secondary-container/70";
}

function difficultyBarClass(level: string): string {
  switch (level) {
    case "easy":
      return "bg-emerald-500";
    case "medium":
      return "bg-amber-500";
    case "hard":
      return "bg-error/80";
    default:
      return "bg-outline-variant";
  }
}

export function QuizAttemptDetailModal({ attemptId, onClose }: QuizAttemptDetailModalProps) {
  const [mounted, setMounted] = useState(false);
  const [data, setData] = useState<QuizAttemptResultResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!attemptId) {
      setData(null);
      setError(null);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    setError(null);

    void fetchQuizAttemptResult(attemptId)
      .then((response) => {
        if (!cancelled) setData(response);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Không thể tải chi tiết bài kiểm tra.");
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [attemptId]);

  useEffect(() => {
    if (!attemptId) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [attemptId]);

  const maxDistribution = useMemo(() => {
    if (!data) return 1;
    return Math.max(...data.score_distribution.map((item) => item.count), 1);
  }, [data]);

  if (!mounted || !attemptId) return null;

  return createPortal(
    <div className="fixed inset-0 z-[220] flex items-center justify-center p-md sm:p-lg">
      <button
        aria-label="Đóng"
        className="absolute inset-0 z-0 bg-black/55 backdrop-blur-[2px]"
        onClick={onClose}
        type="button"
      />
      <div
        className="relative z-10 box-border flex max-h-[min(92vh,860px)] w-[min(920px,calc(100vw-2rem))] flex-col overflow-hidden rounded-xl border border-outline-variant/40 bg-surface-container-lowest shadow-2xl"
        onMouseDown={(event) => event.stopPropagation()}
        role="dialog"
        aria-labelledby="quiz-result-modal-title"
        aria-modal="true"
      >
        <div className="flex shrink-0 items-start justify-between gap-md border-b border-outline-variant bg-surface-container-low px-xl py-lg">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wide text-primary">
              Chi tiết bài kiểm tra
            </p>
            <h2
              id="quiz-result-modal-title"
              className="mt-xs truncate font-headline-sm text-headline-sm font-bold text-primary"
            >
              {data?.attempt.quiz_title ?? "Đang tải..."}
            </h2>
            {data && (
              <p className="mt-xs text-sm text-on-surface-variant">
                {data.attempt.subject_name} · {data.attempt.section_code}
                {data.attempt.submitted_at_label ? ` · ${data.attempt.submitted_at_label}` : ""}
              </p>
            )}
          </div>
          <button
            type="button"
            className="rounded-full p-sm text-on-surface-variant transition-colors hover:bg-surface-container-high"
            onClick={onClose}
            aria-label="Đóng hộp thoại"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-xl py-lg">
          {isLoading ? (
            <p className="text-on-surface-variant">Đang tải chi tiết kết quả...</p>
          ) : error ? (
            <p className="text-error">{error}</p>
          ) : data ? (
            <div className="space-y-xl">
              <div className="grid gap-md sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-xl border border-outline-variant/50 bg-surface-container-low p-lg">
                  <p className="text-xs font-semibold uppercase text-on-surface-variant">Điểm của bạn</p>
                  <p className="mt-sm font-headline-md text-headline-md font-bold text-primary">
                    {data.attempt.score_label ?? "—"}
                  </p>
                  {data.student_score.normalized != null && (
                    <p className="mt-xs text-sm text-on-surface-variant">
                      Quy đổi thang 10:{" "}
                      <strong className="text-on-surface">{data.student_score.normalized}</strong> (
                      {data.student_score.bucket_label})
                    </p>
                  )}
                </div>
                <div className="rounded-xl border border-outline-variant/50 bg-surface-container-low p-lg">
                  <p className="text-xs font-semibold uppercase text-on-surface-variant">Kết quả câu hỏi</p>
                  <p className="mt-sm text-body-lg font-bold text-on-surface">
                    {data.totals.correct_count}/{data.totals.total_questions} đúng
                  </p>
                  <p className="mt-xs text-sm text-on-surface-variant">
                    Sai: {data.totals.incorrect_count} · Chưa trả lời: {data.totals.unanswered_count}
                  </p>
                </div>
                <div className="rounded-xl border border-outline-variant/50 bg-surface-container-low p-lg">
                  <p className="text-xs font-semibold uppercase text-on-surface-variant">Vi phạm</p>
                  <p className="mt-sm font-headline-md text-headline-md font-bold text-error">
                    {data.proctoring.is_proctored ? data.proctoring.violation_count : "—"}
                  </p>
                  <p className="mt-xs text-sm text-on-surface-variant">
                    {data.proctoring.is_proctored
                      ? data.proctoring.is_flagged
                        ? "Phiên đã được đánh dấu cần xem xét"
                        : "Không có cảnh báo nghiêm trọng"
                      : "Bài kiểm tra không giám sát"}
                  </p>
                </div>
                <div className="rounded-xl border border-outline-variant/50 bg-surface-container-low p-lg">
                  <p className="text-xs font-semibold uppercase text-on-surface-variant">Lớp học phần</p>
                  <p className="mt-sm text-body-lg font-bold text-on-surface">
                    {data.class_stats.submitted_count} sinh viên đã nộp
                  </p>
                  <p className="mt-xs text-sm text-on-surface-variant">
                    Điểm TB lớp: {data.class_stats.average_score ?? "—"}/10
                  </p>
                </div>
              </div>

              {data.difficulty_summary.length > 0 && (
                <div className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-lg shadow-sm">
                  <h3 className="mb-md font-headline-sm text-headline-sm font-semibold text-primary">
                    Phân tích theo độ khó
                  </h3>
                  <div className="grid gap-md md:grid-cols-3">
                    {data.difficulty_summary.map((item) => (
                      <div
                        key={item.level}
                        className="rounded-lg border border-outline-variant/40 bg-surface-container-low p-md"
                      >
                        <div className="mb-sm flex items-center justify-between">
                          <span className="font-semibold text-on-surface">{item.label}</span>
                          <span className="text-sm text-on-surface-variant">{item.total} câu</span>
                        </div>
                        <div className="space-y-xs text-sm">
                          <div className="flex justify-between">
                            <span className="text-emerald-700">Đúng</span>
                            <strong>{item.correct}</strong>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-error">Sai</span>
                            <strong>{item.incorrect}</strong>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-on-surface-variant">Chưa trả lời</span>
                            <strong>{item.unanswered}</strong>
                          </div>
                        </div>
                        <div className="mt-md h-2 overflow-hidden rounded-full bg-outline-variant/30">
                          <div
                            className={`h-full ${difficultyBarClass(item.level)}`}
                            style={{
                              width: item.total
                                ? `${Math.round((item.correct / item.total) * 100)}%`
                                : "0%",
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {data.proctoring.is_proctored && (
                <div className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-lg shadow-sm">
                  <div className="mb-md flex flex-col gap-xs sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h3 className="font-headline-sm text-headline-sm font-semibold text-primary">
                        Nhật ký vi phạm
                      </h3>
                      <p className="text-sm text-on-surface-variant">
                        Các lần hệ thống ghi nhận hành vi bất thường trong phiên làm bài
                      </p>
                    </div>
                    <span className="inline-flex items-center rounded-full bg-error-container/30 px-md py-xs text-sm font-semibold text-error">
                      {data.proctoring.violation_count} lần vi phạm
                    </span>
                  </div>

                  {data.proctoring.violations.length === 0 ? (
                    <p className="rounded-lg bg-surface-container-low px-md py-sm text-sm text-on-surface-variant">
                      Không có vi phạm nào được ghi nhận trong phiên này.
                    </p>
                  ) : (
                    <div className="overflow-x-auto rounded-lg border border-outline-variant/40">
                      <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                        <thead className="bg-surface-container font-label-md text-label-md text-on-surface-variant">
                          <tr>
                            <th className="border-b border-outline-variant px-md py-3 font-semibold">STT</th>
                            <th className="border-b border-outline-variant px-md py-3 font-semibold">
                              Thời gian
                            </th>
                            <th className="border-b border-outline-variant px-md py-3 font-semibold">
                              Loại vi phạm
                            </th>
                            <th className="border-b border-outline-variant px-md py-3 font-semibold">Mô tả</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-outline-variant">
                          {data.proctoring.violations.map((violation) => (
                            <tr key={violation.id} className="bg-surface-container-lowest">
                              <td className="px-md py-md font-medium text-on-surface-variant">
                                {String(violation.index).padStart(2, "0")}
                              </td>
                              <td className="px-md py-md whitespace-nowrap text-on-surface-variant">
                                {violation.detected_at_label ?? "—"}
                              </td>
                              <td className="px-md py-md">
                                <span className="inline-flex items-center rounded-full bg-error-container/25 px-sm py-xs text-xs font-semibold text-error">
                                  {violation.violation_type_label}
                                </span>
                              </td>
                              <td className="px-md py-md text-on-surface">
                                {violation.description || "—"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              <div className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-lg shadow-sm">
                <div className="mb-md flex flex-col gap-xs sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h3 className="font-headline-sm text-headline-sm font-semibold text-primary">
                      Phân bố điểm lớp học phần
                    </h3>
                    <p className="text-sm text-on-surface-variant">
                      Cột được tô đậm là nhóm điểm của bạn trên thang 10
                    </p>
                  </div>
                  {data.student_score.normalized != null && (
                    <p className="rounded-lg bg-primary-container/20 px-md py-sm text-sm font-semibold text-primary">
                      Điểm của bạn: {data.student_score.normalized}/10
                    </p>
                  )}
                </div>

                {data.class_stats.submitted_count === 0 ? (
                  <p className="text-sm text-on-surface-variant">
                    Chưa có dữ liệu phân bố điểm trong lớp.
                  </p>
                ) : (
                  <>
                    <div className="flex h-52 items-end justify-between gap-sm border-b border-outline-variant/50 px-md pb-md">
                      {data.score_distribution.map((bucket) => (
                        <div
                          key={bucket.bucket}
                          className="flex min-w-0 flex-1 flex-col items-center"
                        >
                          {bucket.count > 0 && (
                            <span className="mb-xs text-[10px] font-bold text-on-surface-variant">
                              {bucket.count} sv
                            </span>
                          )}
                          <div
                            className={`flex w-full max-w-[72px] flex-col items-center rounded-t-lg ${distributionBarClass(bucket)}`}
                            style={{
                              height: `${Math.max((bucket.count / maxDistribution) * 100, bucket.count > 0 ? 14 : 6)}%`,
                            }}
                            title={bucket.label}
                          />
                        </div>
                      ))}
                    </div>
                    <div className="mt-xs flex justify-between gap-sm px-md text-[10px] font-bold text-on-surface-variant">
                      {data.score_distribution.map((bucket) => (
                        <span
                          key={bucket.bucket}
                          className={`min-w-0 flex-1 text-center ${
                            bucket.is_student_bucket ? "text-primary" : ""
                          }`}
                        >
                          {bucket.label}
                        </span>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          ) : null}
        </div>

        <div className="shrink-0 border-t border-outline-variant px-xl py-md">
          <Button
            type="button"
            className="w-full rounded-lg bg-primary py-3 font-bold text-on-primary sm:w-auto sm:px-xl"
            onClick={onClose}
          >
            Đóng
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
