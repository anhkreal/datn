"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { QuestionBankQuizSchedule } from "@/lib/api/lecturerQuestionBank.types";

function toDatetimeLocalValue(value: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60_000);
  return local.toISOString().slice(0, 16);
}

function fromDatetimeLocalValue(value: string): string | null {
  if (!value.trim()) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}

function resolvePreviewStatus(openAt: string, closeAt: string): { label: string; isOpen: boolean } {
  const now = Date.now();
  const openMs = openAt ? new Date(openAt).getTime() : null;
  const closeMs = closeAt ? new Date(closeAt).getTime() : null;

  if (openMs != null && closeMs != null) {
    return now >= openMs && now <= closeMs
      ? { label: "Đang mở (trong khung thời gian)", isOpen: true }
      : { label: "Đã khóa (ngoài khung thời gian)", isOpen: false };
  }
  if (openMs != null) {
    return now >= openMs
      ? { label: "Đang mở (từ thời gian mở)", isOpen: true }
      : { label: "Chưa mở", isOpen: false };
  }
  if (closeMs != null) {
    return now <= closeMs
      ? { label: "Đang mở (trước thời gian đóng)", isOpen: true }
      : { label: "Đã khóa (quá thời gian đóng)", isOpen: false };
  }
  return { label: "Đã khóa (chưa cấu hình khung thời gian)", isOpen: false };
}

interface QuizScheduleModalProps {
  open: boolean;
  quiz: QuestionBankQuizSchedule | null;
  sectionId: number | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (values: {
    section_id: number;
    open_at: string | null;
    close_at: string | null;
    max_attempts: number;
    weight: number;
  }) => Promise<void>;
}

export function QuizScheduleModal({
  open,
  quiz,
  sectionId,
  isSubmitting,
  onClose,
  onSubmit,
}: QuizScheduleModalProps) {
  const [openAt, setOpenAt] = useState("");
  const [closeAt, setCloseAt] = useState("");
  const [maxAttempts, setMaxAttempts] = useState("1");
  const [weight, setWeight] = useState("0");
  const [error, setError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open || !quiz) return;
    setOpenAt(toDatetimeLocalValue(quiz.open_at));
    setCloseAt(toDatetimeLocalValue(quiz.close_at));
    setMaxAttempts(String(quiz.max_attempts || 1));
    setWeight(quiz.weight ?? "0");
    setError(null);
  }, [open, quiz]);

  const previewStatus = useMemo(
    () => resolvePreviewStatus(openAt, closeAt),
    [openAt, closeAt],
  );

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!sectionId) {
      setError("Vui lòng chọn lớp học phần trước khi cấu hình Quiz.");
      return;
    }

    const attempts = Number(maxAttempts);
    const weightValue = Number(weight);
    if (!Number.isFinite(attempts) || attempts < 1) {
      setError("Số lần làm bài phải ít nhất 1.");
      return;
    }
    if (!Number.isFinite(weightValue) || weightValue < 0) {
      setError("Trọng số phải là số không âm.");
      return;
    }
    if (openAt && closeAt && new Date(openAt).getTime() >= new Date(closeAt).getTime()) {
      setError("Thời gian mở phải trước thời gian đóng.");
      return;
    }

    setError(null);
    try {
      await onSubmit({
        section_id: sectionId,
        open_at: fromDatetimeLocalValue(openAt),
        close_at: fromDatetimeLocalValue(closeAt),
        max_attempts: attempts,
        weight: weightValue,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể cập nhật cấu hình Quiz.");
    }
  };

  if (!open || !mounted || !quiz) return null;

  return createPortal(
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-md sm:p-lg">
      <button aria-label="Đóng" className="absolute inset-0 bg-black/40" onClick={onClose} type="button" />
      <form
        className="relative w-[min(560px,calc(100vw-2rem))] overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest shadow-xl"
        onSubmit={(event) => void handleSubmit(event)}
      >
        <div className="border-b border-outline-variant bg-surface-container-low px-lg py-md">
          <h3 className="font-headline-md text-headline-md text-primary">Cấu hình Quiz</h3>
          <p className="mt-xs text-body-sm text-on-surface-variant">
            Quiz {quiz.quiz_index}: {quiz.title}
          </p>
        </div>

        <div className="space-y-md p-lg">
          {error ? (
            <p className="rounded-lg bg-error-container/20 px-md py-sm text-body-sm text-error">{error}</p>
          ) : null}

          <div className="rounded-lg border border-outline-variant/50 bg-surface-container-low px-md py-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
              Trạng thái (tự động)
            </p>
            <p
              className={`mt-xs font-label-md font-semibold ${
                previewStatus.isOpen ? "text-green-700" : "text-on-surface-variant"
              }`}
            >
              {previewStatus.label}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-md sm:grid-cols-2">
            <label className="block">
              <span className="mb-xs block font-label-md text-label-md text-on-surface-variant">Thời gian mở</span>
              <Input
                className="w-full rounded-lg border border-outline-variant px-md py-sm text-body-sm"
                onChange={(event) => setOpenAt(event.target.value)}
                type="datetime-local"
                value={openAt}
              />
            </label>
            <label className="block">
              <span className="mb-xs block font-label-md text-label-md text-on-surface-variant">Thời gian đóng</span>
              <Input
                className="w-full rounded-lg border border-outline-variant px-md py-sm text-body-sm"
                onChange={(event) => setCloseAt(event.target.value)}
                type="datetime-local"
                value={closeAt}
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-md sm:grid-cols-2">
            <label className="block">
              <span className="mb-xs block font-label-md text-label-md text-on-surface-variant">Số lần làm bài</span>
              <Input
                className="w-full rounded-lg border border-outline-variant px-md py-sm text-body-sm"
                min={1}
                onChange={(event) => setMaxAttempts(event.target.value)}
                type="number"
                value={maxAttempts}
              />
            </label>
            <label className="block">
              <span className="mb-xs block font-label-md text-label-md text-on-surface-variant">
                Trọng số điểm
              </span>
              <Input
                className="w-full rounded-lg border border-outline-variant px-md py-sm text-body-sm"
                min={0}
                onChange={(event) => setWeight(event.target.value)}
                step="0.1"
                type="number"
                value={weight}
              />
              <span className="mt-xs block text-xs text-on-surface-variant">
                Điểm được quy đổi theo tỷ lệ trọng số / tổng trọng số các Quiz.
              </span>
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-md border-t border-outline-variant bg-surface-container-low px-lg py-md">
          <Button
            className="rounded-lg px-lg py-sm font-semibold text-on-surface-variant hover:bg-surface-container-high"
            disabled={isSubmitting}
            onClick={onClose}
            type="button"
          >
            Hủy
          </Button>
          <Button
            className="rounded-lg bg-primary px-lg py-sm font-semibold text-on-primary disabled:opacity-60"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting ? "Đang lưu..." : "Lưu cấu hình"}
          </Button>
        </div>
      </form>
    </div>,
    document.body,
  );
}

function formatSchedule(value: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export { formatSchedule };
