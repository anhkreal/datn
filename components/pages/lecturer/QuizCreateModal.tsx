"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export interface QuizCreateFormValues {
  title: string;
  durationMinutes: number;
  isProctored: boolean;
  examQuestionCount: number;
  file?: File | null;
}

export interface QuizFormInitialValues {
  title: string;
  durationMinutes: number;
  isProctored: boolean;
  examQuestionCount: number;
}

interface QuizCreateModalProps {
  open: boolean;
  mode?: "create" | "edit";
  chapterTitle: string;
  initialValues?: QuizFormInitialValues | null;
  initialExamQuestionCount?: number | null;
  isSubmitting: boolean;
  uploadProgress: number | null;
  onClose: () => void;
  onSubmit: (values: QuizCreateFormValues) => Promise<void>;
}

export function QuizCreateModal({
  open,
  mode = "create",
  chapterTitle,
  initialValues,
  initialExamQuestionCount,
  isSubmitting,
  uploadProgress,
  onClose,
  onSubmit,
}: QuizCreateModalProps) {
  const isEdit = mode === "edit";
  const [title, setTitle] = useState("");
  const [durationMinutes, setDurationMinutes] = useState("15");
  const [examQuestionCount, setExamQuestionCount] = useState("");
  const [isProctored, setIsProctored] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;

    if (initialValues) {
      setTitle(initialValues.title);
      setDurationMinutes(String(initialValues.durationMinutes));
      setExamQuestionCount(String(initialValues.examQuestionCount));
      setIsProctored(initialValues.isProctored);
    } else {
      setTitle("");
      setDurationMinutes("15");
      setExamQuestionCount(
        initialExamQuestionCount != null && initialExamQuestionCount > 0
          ? String(initialExamQuestionCount)
          : "",
      );
      setIsProctored(false);
    }

    setFile(null);
    setError(null);
  }, [open, initialValues, initialExamQuestionCount]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const trimmedTitle = title.trim();
    const duration = Number(durationMinutes);
    const examCount = Number(examQuestionCount);

    if (!trimmedTitle) {
      setError("Vui lòng nhập tiêu đề Quiz.");
      return;
    }
    if (!examQuestionCount.trim()) {
      setError("Vui lòng nhập số câu hỏi kiểm tra.");
      return;
    }
    if (!Number.isFinite(examCount) || examCount < 1 || examCount > 500) {
      setError("Số câu hỏi kiểm tra phải từ 1 đến 500.");
      return;
    }
    if (!Number.isFinite(duration) || duration < 1) {
      setError("Thời gian làm bài phải ít nhất 1 phút.");
      return;
    }
    if (!isEdit && !file) {
      setError("Vui lòng chọn file CSV câu hỏi.");
      return;
    }
    if (file && !file.name.toLowerCase().endsWith(".csv")) {
      setError("Chỉ hỗ trợ file .csv theo template quiz_questions.csv.");
      return;
    }

    setError(null);
    try {
      await onSubmit({
        title: trimmedTitle,
        durationMinutes: duration,
        isProctored,
        examQuestionCount: examCount,
        file,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : isEdit ? "Không thể cập nhật Quiz." : "Không thể tạo Quiz.");
    }
  };

  if (!open || !mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-md sm:p-lg">
      <button
        aria-label="Đóng"
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
        type="button"
      />
      <form
        className="relative w-[min(560px,calc(100vw-2rem))] bg-surface-container-lowest rounded-xl shadow-xl border border-outline-variant overflow-hidden flex flex-col max-h-[90vh]"
        onSubmit={(event) => void handleSubmit(event)}
      >
        <div className="px-lg py-md border-b border-outline-variant bg-surface-container-low flex items-center justify-between">
          <h3 className="font-headline-md text-headline-md text-primary">
            {isEdit ? "Chỉnh sửa bài Quiz" : "Tạo bài Quiz mới"}
          </h3>
          <button
            className="p-1 rounded-full hover:bg-surface-container-high transition-colors"
            onClick={onClose}
            type="button"
          >
            <span className="material-symbols-outlined text-on-surface-variant">close</span>
          </button>
        </div>

        <div className="p-lg space-y-lg overflow-y-auto">
          <p className="text-body-sm text-on-surface-variant">
            Chương: <span className="font-semibold text-on-surface">{chapterTitle}</span>
          </p>

          {error ? (
            <p className="text-body-sm text-error bg-error-container/20 rounded-lg px-md py-sm whitespace-pre-line">
              {error}
            </p>
          ) : null}

          <label className="block">
            <span className="font-label-md text-label-md text-on-surface-variant mb-xs block">
              Tiêu đề Quiz
            </span>
            <Input
              autoFocus
              className="w-full px-md py-sm border border-outline-variant rounded-lg text-body-sm"
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Ví dụ: Kiểm tra nhanh Chương 1"
              value={title}
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
            <label className="block">
              <span className="font-label-md text-label-md text-on-surface-variant mb-xs block">
                Số câu hỏi kiểm tra
              </span>
              <Input
                className="w-full px-md py-sm border border-outline-variant rounded-lg text-body-sm"
                max={500}
                min={1}
                onChange={(event) => setExamQuestionCount(event.target.value)}
                placeholder="Nhập số câu (vd: 10, 20, 30...)"
                type="number"
                value={examQuestionCount}
              />
              <span className="text-body-sm text-on-surface-variant mt-xs block">
                Rút ngẫu nhiên từ ngân hàng CSV mỗi lần làm bài.
              </span>
            </label>
            <label className="block">
              <span className="font-label-md text-label-md text-on-surface-variant mb-xs block">
                Thời gian (phút)
              </span>
              <Input
                className="w-full px-md py-sm border border-outline-variant rounded-lg text-body-sm"
                min={1}
                onChange={(event) => setDurationMinutes(event.target.value)}
                type="number"
                value={durationMinutes}
              />
            </label>
          </div>

          <label className="flex items-center gap-sm">
            <input
              checked={isProctored}
              className="rounded border-outline-variant"
              id="quiz-proctored"
              onChange={(event) => setIsProctored(event.target.checked)}
              type="checkbox"
            />
            <span className="text-body-sm text-on-surface">Bật giám sát (proctoring)</span>
          </label>

          <div>
            <input
              accept=".csv,text/csv"
              className="hidden"
              onChange={(event) => setFile(event.target.files?.[0] ?? null)}
              ref={fileInputRef}
              type="file"
            />
            <button
              className="w-full border-2 border-dashed border-outline-variant rounded-xl p-lg flex flex-col items-center justify-center gap-sm hover:border-primary/50 hover:bg-primary/5 transition-all"
              onClick={() => fileInputRef.current?.click()}
              type="button"
            >
              <span className="material-symbols-outlined text-primary text-3xl">cloud_upload</span>
              <span className="font-body-md font-semibold text-on-surface">
                {file ? file.name : isEdit ? "Thay ngân hàng câu hỏi (CSV, tùy chọn)" : "Chọn file CSV câu hỏi"}
              </span>
              <span className="text-body-sm text-on-surface-variant">Template: quiz_questions.csv</span>
            </button>
          </div>

          <div className="bg-secondary-container/10 border border-secondary/20 rounded-lg p-md flex items-start gap-md">
            <span className="material-symbols-outlined text-secondary shrink-0">info</span>
            <p className="text-body-sm text-on-surface-variant">
              {isEdit
                ? "Cập nhật thông tin Quiz. Chọn CSV mới nếu muốn thay toàn bộ ngân hàng câu hỏi. "
                : "Mã học phần, chương và quiz được gắn tự động từ ngữ cảnh hiện tại. "}
              <Link
                className="text-secondary font-semibold hover:underline"
                href="/import-templates/quiz_questions.csv"
                target="_blank"
              >
                Tải file mẫu
              </Link>
            </p>
          </div>

          {isSubmitting && uploadProgress !== null ? (
            <div>
              <div className="h-2 rounded-full bg-surface-container-high overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-200"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
              <p className="text-body-sm text-on-surface-variant mt-xs">
                Đang tải lên CSV... {uploadProgress}%
              </p>
            </div>
          ) : null}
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
            className="px-lg py-sm bg-primary text-on-primary font-semibold rounded-lg hover:brightness-110 disabled:opacity-60"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting ? (isEdit ? "Đang lưu..." : "Đang tạo...") : isEdit ? "Lưu thay đổi" : "Tạo Quiz từ CSV"}
          </Button>
        </div>
      </form>
    </div>,
    document.body,
  );
}
