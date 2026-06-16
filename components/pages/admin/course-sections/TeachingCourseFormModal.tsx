"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type {
  TeachingCourse,
  TeachingCourseFormPayload,
} from "@/lib/api/courseSections.types";

interface TeachingCourseFormModalProps {
  open: boolean;
  mode: "create" | "edit";
  course?: TeachingCourse | null;
  onClose: () => void;
  onSubmit: (payload: TeachingCourseFormPayload) => Promise<void>;
}

const emptyForm = (): TeachingCourseFormPayload => ({
  subject_code: "",
  lecturer_code: "",
  title: "",
  description: "",
  is_published: false,
});

export function TeachingCourseFormModal({
  open,
  mode,
  course,
  onClose,
  onSubmit,
}: TeachingCourseFormModalProps) {
  const [form, setForm] = useState<TeachingCourseFormPayload>(emptyForm());
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;

    if (mode === "edit" && course) {
      setForm({
        subject_code: course.subject_code,
        lecturer_code: course.lecturer_code,
        title: course.title,
        description: course.description ?? "",
        is_published: course.is_published,
      });
    } else {
      setForm(emptyForm());
    }
    setError(null);
  }, [open, mode, course]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      if (!form.subject_code.trim() || !form.lecturer_code.trim()) {
        throw new Error("Vui lòng nhập mã học phần và mã giảng viên.");
      }
      await onSubmit(form);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể lưu khóa học.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!open || !mounted) return null;

  const inputClass =
    "w-full px-md py-sm border border-outline-variant rounded-lg bg-surface-bright text-body-sm focus:ring-1 focus:ring-primary outline-none";

  return createPortal(
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-md sm:p-lg">
      <button
        aria-label="Đóng"
        className="absolute inset-0 z-0 bg-black/40"
        onClick={onClose}
        type="button"
      />
      <div className="relative z-10 w-[min(760px,calc(100vw-2rem))] bg-surface-container-lowest rounded-xl shadow-xl border border-outline-variant p-xl max-h-[90vh] overflow-y-auto">
        <h3 className="font-headline-md text-headline-md text-primary mb-lg">
          {mode === "create" ? "Thêm khóa học giảng dạy" : "Chỉnh sửa khóa học giảng dạy"}
        </h3>

        {error && (
          <div className="mb-md rounded-lg border border-error/30 bg-error-container/20 px-md py-sm text-body-sm text-error">
            {error}
          </div>
        )}

        <form className="space-y-md" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
            <label className="space-y-xs block">
              <span className="font-label-md text-label-md text-on-surface-variant">
                Mã học phần (subject_code)
              </span>
              <Input
                className={inputClass}
                onChange={(e) => setForm({ ...form, subject_code: e.target.value })}
                placeholder="vd: IT3011"
                required
                value={form.subject_code}
              />
            </label>

            <label className="space-y-xs block">
              <span className="font-label-md text-label-md text-on-surface-variant">
                Mã giảng viên (lecturer_code)
              </span>
              <Input
                className={inputClass}
                onChange={(e) => setForm({ ...form, lecturer_code: e.target.value })}
                placeholder="vd: GV.00892"
                required
                value={form.lecturer_code}
              />
            </label>

            <label className="space-y-xs block md:col-span-2">
              <span className="font-label-md text-label-md text-on-surface-variant">
                Tiêu đề khóa học
              </span>
              <Input
                className={inputClass}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Để trống sẽ dùng tên môn học"
                value={form.title ?? ""}
              />
            </label>

            <label className="space-y-xs block md:col-span-2">
              <span className="font-label-md text-label-md text-on-surface-variant">
                Mô tả
              </span>
              <textarea
                className={`${inputClass} min-h-[96px] resize-y`}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                value={form.description ?? ""}
              />
            </label>

            <label className="flex items-center gap-sm md:col-span-2">
              <input
                checked={Boolean(form.is_published)}
                className="rounded border-outline-variant"
                onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                type="checkbox"
              />
              <span className="text-body-sm text-on-surface">Xuất bản khóa học</span>
            </label>
          </div>

          <div className="flex justify-end gap-sm pt-md border-t border-outline-variant">
            <Button
              className="px-lg py-sm rounded-lg border border-outline-variant"
              onClick={onClose}
              type="button"
            >
              Hủy
            </Button>
            <Button
              className="px-lg py-sm rounded-lg bg-primary text-on-primary font-bold disabled:opacity-60"
              disabled={isSubmitting}
              type="submit"
            >
              {isSubmitting ? "Đang lưu..." : mode === "create" ? "Thêm mới" : "Cập nhật"}
            </Button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}
