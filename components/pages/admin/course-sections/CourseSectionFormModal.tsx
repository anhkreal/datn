"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type {
  CourseSection,
  CourseSectionFormPayload,
  CourseSectionStatus,
  Semester,
} from "@/lib/api/courseSections.types";

const STATUS_OPTIONS: Array<{ value: CourseSectionStatus; label: string }> = [
  { value: "not_started", label: "Chưa bắt đầu" },
  { value: "in_progress", label: "Đang diễn ra" },
  { value: "ended", label: "Đã kết thúc" },
  { value: "full", label: "Lớp đã đầy" },
];

interface CourseSectionFormModalProps {
  open: boolean;
  mode: "create" | "edit";
  section?: CourseSection | null;
  semesters: Semester[];
  onClose: () => void;
  onSubmit: (payload: CourseSectionFormPayload) => Promise<void>;
}

const emptyForm = (): CourseSectionFormPayload => ({
  code: "",
  subject_code: "",
  lecturer_code: "",
  semester_code: "",
  class_name: "",
  capacity: 50,
  status: "not_started",
});

export function CourseSectionFormModal({
  open,
  mode,
  section,
  semesters,
  onClose,
  onSubmit,
}: CourseSectionFormModalProps) {
  const [form, setForm] = useState<CourseSectionFormPayload>(emptyForm());
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;

    if (mode === "edit" && section) {
      setForm({
        code: section.code,
        subject_code: section.subject_code,
        lecturer_code: section.lecturer_code,
        semester_code: section.semester_code,
        class_name: section.class_name ?? "",
        capacity: section.capacity,
        status: section.status,
      });
    } else {
      setForm(emptyForm());
    }
    setError(null);
  }, [open, mode, section]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      if (
        !form.code.trim() ||
        !form.subject_code.trim() ||
        !form.lecturer_code.trim() ||
        !form.semester_code.trim()
      ) {
        throw new Error("Vui lòng điền đầy đủ các trường bắt buộc.");
      }
      await onSubmit(form);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể lưu lớp học phần.");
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
          {mode === "create" ? "Thêm lớp học phần" : "Chỉnh sửa lớp học phần"}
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
                Mã lớp học phần (section_code)
              </span>
              <Input
                className={inputClass}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                required
                value={form.code}
              />
            </label>

            <label className="space-y-xs block">
              <span className="font-label-md text-label-md text-on-surface-variant">
                Mã học phần (subject_id)
              </span>
              <Input
                className={inputClass}
                onChange={(e) => setForm({ ...form, subject_code: e.target.value })}
                required
                value={form.subject_code}
              />
            </label>

            <label className="space-y-xs block">
              <span className="font-label-md text-label-md text-on-surface-variant">
                Mã giảng viên
              </span>
              <Input
                className={inputClass}
                onChange={(e) => setForm({ ...form, lecturer_code: e.target.value })}
                required
                value={form.lecturer_code}
              />
            </label>

            <label className="space-y-xs block">
              <span className="font-label-md text-label-md text-on-surface-variant">
                Học kỳ
              </span>
              {semesters.length > 0 ? (
                <select
                  className={inputClass}
                  onChange={(e) => setForm({ ...form, semester_code: e.target.value })}
                  required
                  value={form.semester_code}
                >
                  <option value="">Chọn học kỳ</option>
                  {semesters.map((semester) => (
                    <option key={semester.id} value={semester.code}>
                      {semester.name} ({semester.code})
                    </option>
                  ))}
                </select>
              ) : (
                <Input
                  className={inputClass}
                  onChange={(e) => setForm({ ...form, semester_code: e.target.value })}
                  placeholder="vd: 2025.2"
                  required
                  value={form.semester_code}
                />
              )}
            </label>

            <label className="space-y-xs block">
              <span className="font-label-md text-label-md text-on-surface-variant">
                Tên lớp hành chính
              </span>
              <Input
                className={inputClass}
                onChange={(e) => setForm({ ...form, class_name: e.target.value })}
                value={form.class_name ?? ""}
              />
            </label>

            <label className="space-y-xs block">
              <span className="font-label-md text-label-md text-on-surface-variant">
                Sĩ số
              </span>
              <Input
                className={inputClass}
                min={1}
                onChange={(e) =>
                  setForm({ ...form, capacity: Number(e.target.value) || 50 })
                }
                required
                type="number"
                value={form.capacity ?? 50}
              />
            </label>

            <label className="space-y-xs block md:col-span-2">
              <span className="font-label-md text-label-md text-on-surface-variant">
                Trạng thái
              </span>
              <select
                className={inputClass}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as CourseSectionStatus })
                }
                value={form.status ?? "not_started"}
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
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
