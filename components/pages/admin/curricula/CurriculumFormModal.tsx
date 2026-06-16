"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { Curriculum, CurriculumFormPayload, MajorOption } from "@/lib/api/curricula.types";

interface CurriculumFormModalProps {
  open: boolean;
  mode: "create" | "edit";
  curriculum?: Curriculum | null;
  majors: MajorOption[];
  onClose: () => void;
  onSubmit: (payload: CurriculumFormPayload) => Promise<void>;
}

const emptyForm = (): CurriculumFormPayload => ({
  major_code: "",
  faculty_name: "",
  program_name: "",
  specialization: "",
  framework_code: "",
  total_credits: "",
  training_language: "Tiếng Việt",
  total_semesters: 8,
  start_semester: 1,
  start_year: new Date().getFullYear(),
  end_semester: 8,
  end_year: new Date().getFullYear() + 4,
  status: "active",
});

export function CurriculumFormModal({
  open,
  mode,
  curriculum,
  majors,
  onClose,
  onSubmit,
}: CurriculumFormModalProps) {
  const [form, setForm] = useState<CurriculumFormPayload>(emptyForm());
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;

    if (mode === "edit" && curriculum) {
      setForm({
        major_code: curriculum.major_code,
        faculty_name: curriculum.faculty_name,
        program_name: curriculum.program_name,
        specialization: curriculum.specialization ?? "",
        framework_code: curriculum.framework_code,
        total_credits: curriculum.total_credits,
        training_language: curriculum.training_language,
        total_semesters: curriculum.total_semesters,
        start_semester: curriculum.start_semester,
        start_year: curriculum.start_year,
        end_semester: curriculum.end_semester,
        end_year: curriculum.end_year,
        status: curriculum.status,
        source_file_name: curriculum.source_file_name ?? "",
      });
    } else {
      setForm(emptyForm());
    }
    setError(null);
  }, [open, mode, curriculum]);

  const handleMajorChange = (majorCode: string) => {
    const major = majors.find((item) => item.code === majorCode);
    setForm((prev) => ({
      ...prev,
      major_code: majorCode,
      faculty_name: major?.faculty_name ?? prev.faculty_name,
    }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      if (!form.major_code.trim() || !form.program_name.trim() || !form.framework_code.trim()) {
        throw new Error("Vui lòng nhập mã ngành, chương trình và mã khung CTĐT.");
      }
      await onSubmit(form);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể lưu chương trình đào tạo.");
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
      <div className="relative z-10 w-[min(860px,calc(100vw-2rem))] bg-surface-container-lowest rounded-xl shadow-xl border border-outline-variant p-xl max-h-[90vh] overflow-y-auto">
        <h3 className="font-headline-md text-headline-md text-primary mb-lg">
          {mode === "create" ? "Thêm chương trình đào tạo" : "Chỉnh sửa CTĐT"}
        </h3>

        {error && (
          <div className="mb-md rounded-lg border border-error/30 bg-error-container/20 px-md py-sm text-body-sm text-error">
            {error}
          </div>
        )}

        <form className="space-y-md" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
            <label className="space-y-xs block">
              <span className="font-label-md text-label-md text-on-surface-variant">Mã ngành</span>
              <select
                className={inputClass}
                onChange={(e) => handleMajorChange(e.target.value)}
                required
                value={form.major_code}
              >
                <option value="">Chọn ngành</option>
                {majors.map((major) => (
                  <option key={major.id} value={major.code}>
                    {major.code} — {major.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-xs block">
              <span className="font-label-md text-label-md text-on-surface-variant">Khoa quản lý</span>
              <Input
                className={inputClass}
                onChange={(e) => setForm({ ...form, faculty_name: e.target.value })}
                placeholder="vd: K. CNTT"
                value={form.faculty_name ?? ""}
              />
            </label>

            <label className="space-y-xs block">
              <span className="font-label-md text-label-md text-on-surface-variant">Chương trình</span>
              <Input
                className={inputClass}
                onChange={(e) => setForm({ ...form, program_name: e.target.value })}
                placeholder="vd: K2020"
                required
                value={form.program_name}
              />
            </label>

            <label className="space-y-xs block">
              <span className="font-label-md text-label-md text-on-surface-variant">Mã khung CTĐT</span>
              <Input
                className={inputClass}
                onChange={(e) => setForm({ ...form, framework_code: e.target.value })}
                placeholder="vd: 1017001"
                required
                value={form.framework_code}
              />
            </label>

            <label className="space-y-xs block md:col-span-2">
              <span className="font-label-md text-label-md text-on-surface-variant">Chuyên ngành (tuỳ chọn)</span>
              <Input
                className={inputClass}
                onChange={(e) => setForm({ ...form, specialization: e.target.value })}
                value={form.specialization ?? ""}
              />
            </label>

            <label className="space-y-xs block">
              <span className="font-label-md text-label-md text-on-surface-variant">Tổng tín chỉ</span>
              <Input
                className={inputClass}
                onChange={(e) => setForm({ ...form, total_credits: e.target.value })}
                required
                type="number"
                step="0.5"
                value={form.total_credits}
              />
            </label>

            <label className="space-y-xs block">
              <span className="font-label-md text-label-md text-on-surface-variant">Ngôn ngữ đào tạo</span>
              <Input
                className={inputClass}
                onChange={(e) => setForm({ ...form, training_language: e.target.value })}
                value={form.training_language ?? "Tiếng Việt"}
              />
            </label>

            <label className="space-y-xs block">
              <span className="font-label-md text-label-md text-on-surface-variant">Số học kỳ</span>
              <Input
                className={inputClass}
                min={1}
                onChange={(e) => setForm({ ...form, total_semesters: Number(e.target.value) })}
                required
                type="number"
                value={form.total_semesters}
              />
            </label>

            <label className="space-y-xs block">
              <span className="font-label-md text-label-md text-on-surface-variant">Trạng thái</span>
              <select
                className={inputClass}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as CurriculumFormPayload["status"] })
                }
                value={form.status ?? "active"}
              >
                <option value="active">Đang áp dụng</option>
                <option value="deprecated">Ngừng áp dụng</option>
              </select>
            </label>

            <label className="space-y-xs block">
              <span className="font-label-md text-label-md text-on-surface-variant">HK bắt đầu</span>
              <Input
                className={inputClass}
                min={1}
                onChange={(e) => setForm({ ...form, start_semester: Number(e.target.value) })}
                required
                type="number"
                value={form.start_semester}
              />
            </label>

            <label className="space-y-xs block">
              <span className="font-label-md text-label-md text-on-surface-variant">Năm bắt đầu</span>
              <Input
                className={inputClass}
                onChange={(e) => setForm({ ...form, start_year: Number(e.target.value) })}
                required
                type="number"
                value={form.start_year}
              />
            </label>

            <label className="space-y-xs block">
              <span className="font-label-md text-label-md text-on-surface-variant">HK kết thúc</span>
              <Input
                className={inputClass}
                min={1}
                onChange={(e) => setForm({ ...form, end_semester: Number(e.target.value) })}
                required
                type="number"
                value={form.end_semester}
              />
            </label>

            <label className="space-y-xs block">
              <span className="font-label-md text-label-md text-on-surface-variant">Năm kết thúc</span>
              <Input
                className={inputClass}
                onChange={(e) => setForm({ ...form, end_year: Number(e.target.value) })}
                required
                type="number"
                value={form.end_year}
              />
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
