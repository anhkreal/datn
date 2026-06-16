"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import {
  exportQuizItemAnalysisCsv,
  fetchQuizItemAnalysis,
  type QuizItemAnalysisResponse,
} from "@/lib/api/quizItemAnalysis";

interface QuizItemAnalysisModalProps {
  open: boolean;
  quizId: number | null;
  quizTitle?: string;
  onClose: () => void;
}

function qualityLabel(flag: string): string {
  switch (flag) {
    case "review":
      return "Cần xem lại";
    case "weak_discrimination":
      return "Phân biệt kém";
    default:
      return "Ổn";
  }
}

function qualityClass(flag: string): string {
  switch (flag) {
    case "review":
      return "bg-amber-100 text-amber-800";
    case "weak_discrimination":
      return "bg-orange-100 text-orange-800";
    default:
      return "bg-emerald-100 text-emerald-800";
  }
}

export function QuizItemAnalysisModal({
  open,
  quizId,
  quizTitle,
  onClose,
}: QuizItemAnalysisModalProps) {
  const [data, setData] = useState<QuizItemAnalysisResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !quizId) {
      setData(null);
      setError(null);
      return;
    }

    setIsLoading(true);
    void fetchQuizItemAnalysis(quizId)
      .then(setData)
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Không thể tải phân tích câu hỏi.");
        setData(null);
      })
      .finally(() => setIsLoading(false));
  }, [open, quizId]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-md">
      <div className="max-h-[90vh] w-full max-w-5xl overflow-hidden rounded-xl bg-surface-container-lowest shadow-xl">
        <div className="flex items-center justify-between border-b border-outline-variant/50 px-lg py-md">
          <div>
            <h2 className="font-headline-sm text-headline-sm font-bold text-primary">
              Phân tích câu hỏi (Item Analysis)
            </h2>
            <p className="text-body-sm text-on-surface-variant">
              {quizTitle ?? data?.quiz.title ?? "Quiz"}
              {data ? ` · ${data.quiz.finished_attempt_count} lượt nộp` : ""}
            </p>
          </div>
          <button
            className="rounded-lg p-xs text-on-surface-variant hover:bg-surface-container-high"
            onClick={onClose}
            type="button"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="max-h-[calc(90vh-140px)] overflow-auto p-lg">
          {isLoading ? (
            <p className="text-on-surface-variant">Đang tải phân tích...</p>
          ) : error ? (
            <p className="text-error">{error}</p>
          ) : !data || data.items.length === 0 ? (
            <p className="text-on-surface-variant">Chưa có dữ liệu bài làm để phân tích.</p>
          ) : (
            <>
              <div className="mb-md flex flex-wrap gap-md text-body-sm text-on-surface-variant">
                <span>
                  Tổng câu: <strong>{data.summary.question_count}</strong>
                </span>
                <span>
                  Cần xem lại: <strong className="text-error">{data.summary.needs_review_count}</strong>
                </span>
              </div>
              <div className="overflow-x-auto rounded-lg border border-outline-variant/50">
                <table className="w-full min-w-[760px] border-collapse text-left text-body-sm">
                  <thead className="bg-surface-container-high text-on-surface-variant">
                    <tr>
                      <th className="px-md py-sm">Câu</th>
                      <th className="px-md py-sm">Độ khó</th>
                      <th className="px-md py-sm">Lượt làm</th>
                      <th className="px-md py-sm">P-value</th>
                      <th className="px-md py-sm">Phân biệt</th>
                      <th className="px-md py-sm">Chất lượng</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/20">
                    {data.items.map((item) => (
                      <tr key={item.question_id}>
                        <td className="px-md py-sm max-w-xs">
                          <span className="line-clamp-2">{item.text}</span>
                        </td>
                        <td className="px-md py-sm">{item.difficulty_label}</td>
                        <td className="px-md py-sm">
                          {item.correct_count}/{item.attempt_count}
                        </td>
                        <td className="px-md py-sm">{item.p_value ?? "—"}%</td>
                        <td className="px-md py-sm">{item.discrimination ?? "—"}%</td>
                        <td className="px-md py-sm">
                          <span
                            className={`rounded-full px-sm py-xs text-xs font-semibold ${qualityClass(item.quality_flag)}`}
                          >
                            {qualityLabel(item.quality_flag)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        <div className="flex justify-end gap-sm border-t border-outline-variant/50 px-lg py-md">
          <Button
            className="rounded-lg border border-outline-variant px-md py-sm"
            disabled={!quizId || isExporting}
            onClick={() => {
              if (!quizId) return;
              setIsExporting(true);
              void exportQuizItemAnalysisCsv(quizId).finally(() => setIsExporting(false));
            }}
            type="button"
          >
            {isExporting ? "Đang xuất..." : "Xuất CSV"}
          </Button>
          <Button
            className="rounded-lg bg-primary px-md py-sm text-on-primary"
            onClick={onClose}
            type="button"
          >
            Đóng
          </Button>
        </div>
      </div>
    </div>
  );
}
