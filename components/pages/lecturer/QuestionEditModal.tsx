"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { QuestionBankQuestionDetail } from "@/lib/api/lecturerQuestionBank.types";

interface QuestionEditModalProps {
  open: boolean;
  question: QuestionBankQuestionDetail | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (values: {
    text: string;
    explanation: string;
    difficulty: string;
    points: string;
    is_active: boolean;
    question_type: "single" | "multiple";
    options: Array<{ label: string; text: string; is_correct: boolean }>;
  }) => Promise<void>;
}

const LABELS = ["A", "B", "C", "D", "E"] as const;

export function QuestionEditModal({
  open,
  question,
  isSubmitting,
  onClose,
  onSubmit,
}: QuestionEditModalProps) {
  const [text, setText] = useState("");
  const [explanation, setExplanation] = useState("");
  const [difficulty, setDifficulty] = useState("medium");
  const [points, setPoints] = useState("1");
  const [isActive, setIsActive] = useState(true);
  const [questionType, setQuestionType] = useState<"single" | "multiple">("single");
  const [options, setOptions] = useState<Record<string, { text: string; is_correct: boolean }>>({});
  const [error, setError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open || !question) return;
    setText(question.text);
    setExplanation(question.explanation ?? "");
    setDifficulty(question.difficulty);
    setPoints(question.points);
    setIsActive(question.is_active);
    setQuestionType(question.question_type ?? "single");
    const nextOptions: Record<string, { text: string; is_correct: boolean }> = {};
    for (const label of LABELS) {
      const existing = question.options.find((option) => option.label === label);
      nextOptions[label] = {
        text: existing?.text ?? "",
        is_correct: existing?.is_correct ?? false,
      };
    }
    setOptions(nextOptions);
    setError(null);
  }, [open, question]);

  const handleQuestionTypeChange = (nextType: "single" | "multiple") => {
    setQuestionType(nextType);
    if (nextType === "single") {
      setOptions((current) => {
        const firstCorrect = LABELS.find((label) => current[label]?.is_correct);
        const next = { ...current };
        for (const label of LABELS) {
          next[label] = {
            text: current[label]?.text ?? "",
            is_correct: firstCorrect ? label === firstCorrect : false,
          };
        }
        return next;
      });
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!text.trim()) {
      setError("Nội dung câu hỏi không được để trống.");
      return;
    }

    const optionRows = LABELS.map((label) => ({
      label,
      text: options[label]?.text.trim() ?? "",
      is_correct: options[label]?.is_correct ?? false,
    })).filter((row) => row.text);

    if (optionRows.length < 2) {
      setError("Cần ít nhất 2 phương án có nội dung.");
      return;
    }

    const correctCount = optionRows.filter((row) => row.is_correct).length;
    if (correctCount < 1) {
      setError("Phải chọn ít nhất một đáp án đúng.");
      return;
    }
    if (questionType === "single" && correctCount !== 1) {
      setError("Câu một đáp án chỉ được có đúng 1 đáp án đúng.");
      return;
    }
    if (questionType === "multiple" && correctCount < 2) {
      setError("Câu nhiều đáp án cần ít nhất 2 đáp án đúng.");
      return;
    }

    setError(null);
    try {
      await onSubmit({
        text: text.trim(),
        explanation: explanation.trim(),
        difficulty,
        points,
        is_active: isActive,
        question_type: questionType,
        options: optionRows,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể lưu câu hỏi.");
    }
  };

  if (!open || !mounted || !question) return null;

  return createPortal(
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-md sm:p-lg">
      <button aria-label="Đóng" className="absolute inset-0 bg-black/40" onClick={onClose} type="button" />
      <form
        className="relative w-[min(720px,calc(100vw-2rem))] bg-surface-container-lowest rounded-xl shadow-xl border border-outline-variant overflow-hidden flex flex-col max-h-[90vh]"
        onSubmit={(event) => void handleSubmit(event)}
      >
        <div className="px-lg py-md border-b border-outline-variant bg-surface-container-low">
          <h3 className="font-headline-md text-headline-md text-primary">Chỉnh sửa câu hỏi</h3>
        </div>

        <div className="p-lg space-y-md overflow-y-auto">
          {error ? (
            <p className="text-body-sm text-error bg-error-container/20 rounded-lg px-md py-sm">{error}</p>
          ) : null}

          <label className="block">
            <span className="font-label-md text-label-md text-on-surface-variant mb-xs block">Nội dung câu hỏi</span>
            <textarea
              className="w-full min-h-[96px] px-md py-sm border border-outline-variant rounded-lg text-body-sm"
              onChange={(event) => setText(event.target.value)}
              value={text}
            />
          </label>

          <label className="block">
            <span className="font-label-md text-label-md text-on-surface-variant mb-xs block">Giải thích</span>
            <textarea
              className="w-full min-h-[64px] px-md py-sm border border-outline-variant rounded-lg text-body-sm"
              onChange={(event) => setExplanation(event.target.value)}
              value={explanation}
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-md">
            <label className="block">
              <span className="font-label-md text-label-md text-on-surface-variant mb-xs block">Loại câu hỏi</span>
              <select
                className="w-full px-md py-sm border border-outline-variant rounded-lg text-body-sm bg-surface-container-lowest"
                onChange={(event) =>
                  handleQuestionTypeChange(event.target.value as "single" | "multiple")
                }
                value={questionType}
              >
                <option value="single">Một đáp án</option>
                <option value="multiple">Nhiều đáp án</option>
              </select>
            </label>
            <label className="block">
              <span className="font-label-md text-label-md text-on-surface-variant mb-xs block">Độ khó</span>
              <select
                className="w-full px-md py-sm border border-outline-variant rounded-lg text-body-sm bg-surface-container-lowest"
                onChange={(event) => setDifficulty(event.target.value)}
                value={difficulty}
              >
                <option value="easy">Dễ</option>
                <option value="medium">Trung bình</option>
                <option value="hard">Khó</option>
              </select>
            </label>
            <label className="block">
              <span className="font-label-md text-label-md text-on-surface-variant mb-xs block">Điểm</span>
              <Input
                className="w-full px-md py-sm border border-outline-variant rounded-lg text-body-sm"
                min={0}
                onChange={(event) => setPoints(event.target.value)}
                step="0.1"
                type="number"
                value={points}
              />
            </label>
            <label className="flex items-end gap-sm pb-sm">
              <input
                checked={isActive}
                className="rounded border-outline-variant"
                onChange={(event) => setIsActive(event.target.checked)}
                type="checkbox"
              />
              <span className="text-body-sm text-on-surface">Đang sử dụng</span>
            </label>
          </div>

          <div className="space-y-sm">
            <p className="font-label-md text-label-md text-on-surface-variant">
              Phương án trả lời
              {questionType === "multiple" ? " (chọn nhiều đáp án đúng)" : " (chọn một đáp án đúng)"}
            </p>
            {LABELS.map((label) => (
              <div className="flex items-center gap-sm" key={label}>
                <span className="w-8 font-semibold text-on-surface">{label}</span>
                <Input
                  className="flex-1 px-md py-sm border border-outline-variant rounded-lg text-body-sm"
                  onChange={(event) =>
                    setOptions((current) => ({
                      ...current,
                      [label]: {
                        text: event.target.value,
                        is_correct: current[label]?.is_correct ?? false,
                      },
                    }))
                  }
                  placeholder={`Phương án ${label}`}
                  value={options[label]?.text ?? ""}
                />
                <label className="flex items-center gap-xs shrink-0 text-body-sm">
                  <input
                    checked={options[label]?.is_correct ?? false}
                    name={questionType === "single" ? "correct-option" : undefined}
                    onChange={() =>
                      setOptions((current) => {
                        if (questionType === "single") {
                          const next = { ...current };
                          for (const key of LABELS) {
                            next[key] = {
                              text: current[key]?.text ?? "",
                              is_correct: key === label,
                            };
                          }
                          return next;
                        }
                        return {
                          ...current,
                          [label]: {
                            text: current[label]?.text ?? "",
                            is_correct: !current[label]?.is_correct,
                          },
                        };
                      })
                    }
                    type={questionType === "single" ? "radio" : "checkbox"}
                  />
                  Đúng
                </label>
              </div>
            ))}
          </div>
        </div>

        <div className="px-lg py-md bg-surface-container-low border-t border-outline-variant flex justify-end gap-md">
          <Button
            className="px-lg py-sm text-on-surface-variant font-semibold hover:bg-surface-container-high rounded-lg"
            disabled={isSubmitting}
            onClick={onClose}
            type="button"
          >
            Hủy
          </Button>
          <Button
            className="px-lg py-sm bg-primary text-on-primary font-semibold rounded-lg disabled:opacity-60"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting ? "Đang lưu..." : "Lưu câu hỏi"}
          </Button>
        </div>
      </form>
    </div>,
    document.body,
  );
}
