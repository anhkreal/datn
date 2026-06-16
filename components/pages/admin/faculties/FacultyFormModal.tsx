"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { Faculty, FacultyFormPayload } from "@/lib/api/faculties.types";

interface FacultyFormModalProps {
  open: boolean;
  mode: "create" | "edit";
  faculty?: Faculty | null;
  onClose: () => void;
  onSubmit: (payload: FacultyFormPayload) => Promise<void>;
}

const emptyForm = (): FacultyFormPayload => ({
  code: "",
  name: "",
  description: "",
  is_active: true,
});

export function FacultyFormModal({
  open,
  mode,
  faculty,
  onClose,
  onSubmit,
}: FacultyFormModalProps) {
  const [form, setForm] = useState<FacultyFormPayload>(emptyForm());
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;

    if (mode === "edit" && faculty) {
      setForm({
        code: faculty.code ?? "",
        name: faculty.name,
        description: faculty.description ?? "",
        is_active: faculty.is_active,
      });
    } else {
      setForm(emptyForm());
    }
    setError(null);
  }, [open, mode, faculty]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      if (!form.code.trim() || !form.name.trim()) {
        throw new Error("Vui lòng nhập mã khoa và tên khoa.");
      }
      await onSubmit(form);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể lưu khoa.");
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
          {mode === "create" ? "Thêm khoa" : "Chỉnh sửa khoa"}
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
                Mã khoa (faculty_code)
              </span>
              <Input
                className={inputClass}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                placeholder="vd: K.CNTT"
                required
                value={form.code}
              />
            </label>

            <label className="space-y-xs block">
              <span className="font-label-md text-label-md text-on-surface-variant">
                Tên khoa (faculty_name)
              </span>
              <Input
                className={inputClass}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="vd: K. Công nghệ Thông tin"
                required
                value={form.name}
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
                checked={Boolean(form.is_active)}
                className="rounded border-outline-variant"
                onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                type="checkbox"
              />
              <span className="text-body-sm text-on-surface">Đang hoạt động</span>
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
