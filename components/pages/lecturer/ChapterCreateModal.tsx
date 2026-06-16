"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export interface ChapterCreateFormValues {
  title: string;
  maxQuestions: number;
}

interface ChapterCreateModalProps {
  open: boolean;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (values: ChapterCreateFormValues) => Promise<void>;
}

export function ChapterCreateModal({
  open,
  isSubmitting,
  onClose,
  onSubmit,
}: ChapterCreateModalProps) {
  const [title, setTitle] = useState("");
  const [maxQuestions, setMaxQuestions] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    setTitle("");
    setMaxQuestions("");
    setError(null);
  }, [open]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = title.trim();
    const limit = Number(maxQuestions);

    if (!trimmed) {
      setError("Vui lòng nhập tên chương.");
      return;
    }
    if (!maxQuestions.trim()) {
      setError("Vui lòng nhập số câu hỏi kiểm tra.");
      return;
    }
    if (!Number.isFinite(limit) || limit < 1 || limit > 500) {
      setError("Số câu hỏi kiểm tra phải từ 1 đến 500.");
      return;
    }

    setError(null);
    try {
      await onSubmit({ title: trimmed, maxQuestions: limit });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể thêm chương.");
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
        className="relative w-[min(520px,calc(100vw-2rem))] bg-surface-container-lowest rounded-xl shadow-xl border border-outline-variant p-xl"
        onSubmit={(event) => void handleSubmit(event)}
      >
        <h3 className="font-headline-md text-headline-md text-primary mb-md">Thêm chương mới</h3>
        <p className="text-body-sm text-on-surface-variant mb-lg">
          Nhập tên chương và số câu hỏi rút ra ngẫu nhiên mỗi lần sinh viên làm bài kiểm tra.
        </p>

        {error ? (
          <p className="mb-md text-body-sm text-error bg-error-container/20 rounded-lg px-md py-sm">
            {error}
          </p>
        ) : null}

        <label className="block mb-md">
          <span className="font-label-md text-label-md text-on-surface-variant mb-xs block">
            Tên chương
          </span>
          <Input
            autoFocus
            className="w-full px-md py-sm border border-outline-variant rounded-lg text-body-sm"
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Ví dụ: Chương 4: Đồ thị có hướng"
            value={title}
          />
        </label>

        <label className="block mb-lg">
          <span className="font-label-md text-label-md text-on-surface-variant mb-xs block">
            Số câu hỏi kiểm tra
          </span>
          <Input
            className="w-full px-md py-sm border border-outline-variant rounded-lg text-body-sm"
            max={500}
            min={1}
            onChange={(event) => setMaxQuestions(event.target.value)}
            placeholder="Nhập số câu (vd: 10, 20, 30...)"
            type="number"
            value={maxQuestions}
          />
          <span className="text-body-sm text-on-surface-variant mt-xs block">
            Mỗi lần kiểm tra hệ thống rút ngẫu nhiên số câu này từ ngân hàng câu hỏi (1–500).
          </span>
        </label>

        <div className="flex justify-end gap-sm">
          <Button
            className="px-lg py-sm rounded-lg border border-outline-variant hover:bg-surface-container-high text-body-sm"
            disabled={isSubmitting}
            onClick={onClose}
            type="button"
          >
            Hủy
          </Button>
          <Button
            className="bg-primary text-white flex items-center gap-sm px-lg py-sm rounded-lg hover:bg-primary-container transition-soft font-label-md shadow-md disabled:opacity-60"
            disabled={isSubmitting}
            type="submit"
          >
            <span className="material-symbols-outlined">add_circle</span>
            {isSubmitting ? "Đang thêm..." : "Thêm chương"}
          </Button>
        </div>
      </form>
    </div>,
    document.body,
  );
}
