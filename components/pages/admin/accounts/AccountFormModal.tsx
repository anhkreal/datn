"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { fetchCurricula } from "@/lib/api/curricula";
import type { Curriculum } from "@/lib/api/curricula.types";
import type { AdminUser, UserFormPayload } from "@/lib/api/users.types";

const ROLE_OPTIONS = [
  { value: "student", label: "Sinh viên" },
  { value: "lecturer", label: "Giảng viên" },
  { value: "admin", label: "Quản trị viên" },
] as const;

const STATUS_OPTIONS = [
  { value: "active", label: "Đang hoạt động" },
  { value: "locked", label: "Bị khóa" },
] as const;

interface AccountFormModalProps {
  open: boolean;
  mode: "create" | "edit";
  user?: AdminUser | null;
  onClose: () => void;
  onSubmit: (payload: UserFormPayload) => Promise<void>;
}

const emptyForm = (): UserFormPayload => ({
  username: "",
  email: "",
  full_name: "",
  password: "",
  role: "student",
  status: "active",
  profile: {
    user_code: "",
    class_name: "",
    academic_title: "",
    curriculum_id: null,
  },
});

export function AccountFormModal({
  open,
  mode,
  user,
  onClose,
  onSubmit,
}: AccountFormModalProps) {
  const [form, setForm] = useState<UserFormPayload>(emptyForm());
  const [curricula, setCurricula] = useState<Curriculum[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;

    if (mode === "edit" && user) {
      setForm({
        email: user.email,
        full_name: user.full_name,
        role: user.role,
        status: user.status,
        password: "",
        profile: {
          user_code: user.user_code,
          class_name: user.profile?.class_name ?? "",
          academic_title: user.profile?.academic_title ?? "",
          curriculum_id: user.profile?.curriculum_id ?? null,
        },
      });
    } else {
      setForm(emptyForm());
    }
    setError(null);
  }, [open, mode, user]);

  useEffect(() => {
    if (!open || form.role !== "student") return;
    let cancelled = false;
    void fetchCurricula({ status: "active", page_size: 200 })
      .then((response) => {
        if (!cancelled) setCurricula(response.results);
      })
      .catch(() => {
        if (!cancelled) setCurricula([]);
      });
    return () => {
      cancelled = true;
    };
  }, [open, form.role]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const payload: UserFormPayload = {
        ...form,
        profile: {
          user_code: form.profile?.user_code || form.username || user?.username,
          class_name: form.profile?.class_name || null,
          academic_title: form.profile?.academic_title || null,
          curriculum_id:
            form.role === "student" ? form.profile?.curriculum_id ?? null : null,
        },
      };

      if (mode === "create") {
        if (!payload.username?.trim()) {
          throw new Error("Vui lòng nhập tên đăng nhập.");
        }
        if (!payload.password?.trim()) {
          throw new Error("Vui lòng nhập mật khẩu.");
        }
      } else if (!payload.password) {
        delete payload.password;
      }

      await onSubmit(payload);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể lưu tài khoản.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!open || !mounted) return null;

  const modal = (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-md sm:p-lg">
      <button
        aria-label="Đóng"
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
        type="button"
      />
      <div className="relative w-[min(760px,calc(100vw-2rem))] bg-surface-container-lowest rounded-xl shadow-xl border border-outline-variant p-xl max-h-[90vh] overflow-y-auto">
        <h3 className="font-headline-md text-headline-md text-primary mb-lg">
          {mode === "create" ? "Thêm tài khoản" : "Chỉnh sửa tài khoản"}
        </h3>

        {error && (
          <div className="mb-md rounded-lg border border-error/30 bg-error-container/20 px-md py-sm text-body-sm text-error">
            {error}
          </div>
        )}

        <form className="space-y-md" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
            {mode === "create" && (
              <Field label="Tên đăng nhập">
                <Input
                  className={inputClass}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  required
                  value={form.username ?? ""}
                />
              </Field>
            )}

            <Field
              className={mode === "edit" ? "md:col-span-2" : undefined}
              label="Mã số (SV/GV)"
            >
              <Input
                className={inputClass}
                onChange={(e) =>
                  setForm({
                    ...form,
                    profile: { ...form.profile, user_code: e.target.value },
                  })
                }
                value={form.profile?.user_code ?? ""}
              />
            </Field>

            <Field label="Họ và tên">
              <Input
                className={inputClass}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                required
                value={form.full_name}
              />
            </Field>

            <Field label="Email">
              <Input
                className={inputClass}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
                type="email"
                value={form.email}
              />
            </Field>

            <Field label="Vai trò">
              <select
                className={inputClass}
                onChange={(e) =>
                  setForm({ ...form, role: e.target.value as UserFormPayload["role"] })
                }
                value={form.role}
              >
                {ROLE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Trạng thái">
              <select
                className={inputClass}
                onChange={(e) =>
                  setForm({
                    ...form,
                    status: e.target.value as UserFormPayload["status"],
                  })
                }
                value={form.status}
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </Field>

            {form.role === "student" && (
              <>
                <Field label="Lớp">
                  <Input
                    className={inputClass}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        profile: { ...form.profile, class_name: e.target.value },
                      })
                    }
                    value={form.profile?.class_name ?? ""}
                  />
                </Field>
                <Field label="Chương trình đào tạo">
                  <select
                    className={inputClass}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        profile: {
                          ...form.profile,
                          curriculum_id: e.target.value ? Number(e.target.value) : null,
                        },
                      })
                    }
                    value={form.profile?.curriculum_id ?? ""}
                  >
                    <option value="">— Chưa gán —</option>
                    {curricula.map((curriculum) => (
                      <option key={curriculum.id} value={curriculum.id}>
                        {curriculum.display_name || curriculum.program_name}
                      </option>
                    ))}
                  </select>
                </Field>
              </>
            )}

            {form.role === "lecturer" && (
              <Field label="Học hàm / Học vị">
                <Input
                  className={inputClass}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      profile: { ...form.profile, academic_title: e.target.value },
                    })
                  }
                  value={form.profile?.academic_title ?? ""}
                />
              </Field>
            )}

            <Field
              className="md:col-span-2"
              label={
                mode === "create"
                  ? "Mật khẩu"
                  : "Mật khẩu mới (để trống nếu không đổi)"
              }
            >
              <Input
                className={inputClass}
                minLength={6}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required={mode === "create"}
                type="password"
                value={form.password ?? ""}
              />
            </Field>
          </div>

          <div className="flex justify-end gap-sm pt-md border-t border-outline-variant">
            <Button
              className="px-lg py-sm rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container-high"
              onClick={onClose}
              type="button"
            >
              Hủy
            </Button>
            <Button
              className="px-lg py-sm rounded-lg bg-primary text-on-primary font-bold hover:brightness-110 disabled:opacity-60"
              disabled={isSubmitting}
              type="submit"
            >
              {isSubmitting ? "Đang lưu..." : "Lưu"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );

  return createPortal(modal, document.body);
}

function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`space-y-xs ${className ?? ""}`}>
      <label className="font-label-md text-label-md text-on-surface-variant">
        {label}
      </label>
      {children}
    </div>
  );
}

const inputClass =
  "w-full px-md py-sm border border-outline-variant rounded-lg bg-surface-bright text-body-sm focus:ring-1 focus:ring-primary focus:border-primary outline-none";
