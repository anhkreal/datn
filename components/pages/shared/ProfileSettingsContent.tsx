"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { AvatarImage } from "@/components/ui/AvatarImage";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ToastStack } from "@/components/ui/ToastStack";
import { ThemeSettingsSection } from "@/components/shared/theme/ThemeToggle";
import { useAuth, getUserAvatar } from "@/context/AuthProvider";
import { useToast } from "@/hooks/useToast";
import type { Role } from "@/lib/navigation";

interface ProfileSettingsContentProps {
  role: Role;
}

const AVATAR_ACCEPT = "image/jpeg,image/png,image/webp,image/gif";
const AVATAR_MAX_BYTES = 2 * 1024 * 1024;

function ReadOnlyField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <label className="block font-label-md text-label-md text-on-surface-variant mb-xs">
        {label}
      </label>
      <div className="px-md py-sm rounded-xl bg-surface-container-low border border-outline-variant text-body-md text-on-surface">
        {value || "—"}
      </div>
    </div>
  );
}

export function ProfileSettingsContent({ role }: ProfileSettingsContentProps) {
  const { user, updateProfile, uploadAvatar, isLoading } = useAuth();
  const { toasts, showSuccess, showError, dismiss } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [careerGoal, setCareerGoal] = useState("");
  const [password, setPassword] = useState("");
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  useEffect(() => {
    if (!user) return;
    setFullName(user.full_name);
    setPhone(user.profile?.phone ?? "");
    setCareerGoal(user.profile?.career_goal ?? "");
    setPassword("");
    setAvatarPreview(user.avatar_url);
  }, [user]);

  useEffect(() => {
    return () => {
      if (avatarPreview?.startsWith("blob:")) {
        URL.revokeObjectURL(avatarPreview);
      }
    };
  }, [avatarPreview]);

  async function handleAvatarChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showError("Vui lòng chọn file ảnh JPG, PNG, WEBP hoặc GIF.");
      return;
    }
    if (file.size > AVATAR_MAX_BYTES) {
      showError("Ảnh đại diện không được vượt quá 2MB.");
      return;
    }

    const localPreview = URL.createObjectURL(file);
    setAvatarPreview(localPreview);
    setUploadingAvatar(true);
    try {
      const updatedUser = await uploadAvatar(file);
      setAvatarPreview(updatedUser.avatar_url);
      showSuccess("Đã cập nhật ảnh đại diện.");
    } catch (error) {
      setAvatarPreview(user?.avatar_url ?? null);
      showError(error instanceof Error ? error.message : "Không thể tải ảnh đại diện.");
    } finally {
      setUploadingAvatar(false);
      URL.revokeObjectURL(localPreview);
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!user) return;

    setSaving(true);
    try {
      await updateProfile({
        full_name: fullName.trim(),
        phone: phone.trim() || null,
        ...(role === "student" ? { career_goal: careerGoal.trim() || null } : {}),
        ...(password.trim() ? { password: password.trim() } : {}),
      });
      setPassword("");
      showSuccess("Đã cập nhật thông tin cá nhân.");
    } catch (error) {
      showError(
        error instanceof Error ? error.message : "Không thể cập nhật thông tin.",
      );
    } finally {
      setSaving(false);
    }
  }

  if (isLoading || !user) {
    return (
      <div className="flex items-center justify-center min-h-[320px] text-on-surface-variant">
        Đang tải thông tin tài khoản...
      </div>
    );
  }

  const avatar = avatarPreview ?? getUserAvatar(user, role);
  const profile = user.profile;

  return (
    <div className="space-y-lg">
      <div>
        <h1 className="font-headline-lg text-headline-lg font-bold text-on-surface">
          Cài đặt tài khoản
        </h1>
        <p className="text-body-md text-on-surface-variant mt-xs">
          Xem và chỉnh sửa thông tin cá nhân. Tên đăng nhập và email do nhà
          trường cấp; liên hệ Phòng Đào tạo nếu cần thay đổi.
        </p>
      </div>

      <ThemeSettingsSection />

      <div className="grid grid-cols-1 xl:grid-cols-[280px_1fr] gap-lg">
        <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-lg flex flex-col items-center text-center">
          <div className="relative h-28 w-28 rounded-full overflow-hidden border-4 border-primary/20 mb-md">
            <AvatarImage alt={user.full_name} sizes="112px" src={avatar} />
          </div>
          <input
            ref={fileInputRef}
            accept={AVATAR_ACCEPT}
            className="hidden"
            type="file"
            onChange={(event) => void handleAvatarChange(event)}
          />
          <Button
            type="button"
            className="mb-sm rounded-xl border border-outline-variant px-md py-sm text-sm font-medium text-primary hover:bg-surface-container-low disabled:opacity-60"
            disabled={uploadingAvatar}
            onClick={() => fileInputRef.current?.click()}
          >
            <span className="material-symbols-outlined mr-xs align-middle text-[18px]">
              upload
            </span>
            {uploadingAvatar ? "Đang tải ảnh..." : "Tải ảnh đại diện"}
          </Button>
          <p className="text-xs text-on-surface-variant">
            JPG, PNG, WEBP hoặc GIF · tối đa 2MB
          </p>
          <p className="font-headline-sm text-headline-sm font-bold text-on-surface mt-md">
            {user.full_name}
          </p>
          <p className="text-body-sm text-on-surface-variant mt-xs">
            {user.role_label ?? user.role}
          </p>
          <span className="mt-sm inline-flex items-center gap-xs px-sm py-xs rounded-full bg-primary-container text-on-primary-container text-xs font-medium">
            <span className="material-symbols-outlined text-[16px]">verified</span>
            {user.status_label ?? user.status}
          </span>
        </div>

        <form
          className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-lg space-y-lg"
          onSubmit={(event) => {
            void handleSubmit(event);
          }}
        >
          <div>
            <h2 className="font-headline-sm text-headline-sm font-semibold text-on-surface mb-md">
              Thông tin cơ bản
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
              <ReadOnlyField label="Tên đăng nhập" value={user.username} />
              <ReadOnlyField label="Mã số" value={profile?.user_code ?? user.username} />
              <div>
                <label className="block font-label-md text-label-md text-on-surface-variant mb-xs">
                  Họ và tên
                </label>
                <Input
                  className="w-full px-md py-sm rounded-xl bg-surface-container-low border border-outline-variant text-body-md focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  onChange={(event) => setFullName(event.target.value)}
                  required
                  value={fullName}
                />
              </div>
              <ReadOnlyField label="Email" value={user.email} />
              <div>
                <label className="block font-label-md text-label-md text-on-surface-variant mb-xs">
                  Số điện thoại
                </label>
                <Input
                  className="w-full px-md py-sm rounded-xl bg-surface-container-low border border-outline-variant text-body-md focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  onChange={(event) => setPhone(event.target.value)}
                  value={phone}
                />
              </div>
            </div>
          </div>

          {role === "student" && (
            <div>
              <h2 className="font-headline-sm text-headline-sm font-semibold text-on-surface mb-md">
                Thông tin học vụ
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
                {profile?.faculty_name && (
                  <ReadOnlyField label="Khoa" value={profile.faculty_name} />
                )}
                {profile?.major_name && (
                  <ReadOnlyField label="Ngành" value={profile.major_name} />
                )}
                {profile?.cohort_name && (
                  <ReadOnlyField label="Khóa" value={profile.cohort_name} />
                )}
                {profile?.class_name && (
                  <ReadOnlyField label="Lớp" value={profile.class_name} />
                )}
                <ReadOnlyField
                  label="Chương trình đào tạo"
                  value={profile?.curriculum_name ?? "Chưa được gán"}
                />
              </div>
            </div>
          )}

          {role !== "student" &&
            (profile?.faculty_name ||
              profile?.major_name ||
              profile?.cohort_name ||
              profile?.class_name ||
              profile?.academic_title) && (
            <div>
              <h2 className="font-headline-sm text-headline-sm font-semibold text-on-surface mb-md">
                Thông tin học vụ
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
                {profile?.faculty_name && (
                  <ReadOnlyField label="Khoa" value={profile.faculty_name} />
                )}
                {profile?.major_name && (
                  <ReadOnlyField label="Ngành" value={profile.major_name} />
                )}
                {profile?.cohort_name && (
                  <ReadOnlyField label="Khóa" value={profile.cohort_name} />
                )}
                {profile?.class_name && (
                  <ReadOnlyField label="Lớp" value={profile.class_name} />
                )}
                {profile?.academic_title && (
                  <ReadOnlyField label="Học hàm / chức danh" value={profile.academic_title} />
                )}
              </div>
            </div>
          )}

          {role === "student" && (
            <div>
              <h2 className="font-headline-sm text-headline-sm font-semibold text-on-surface mb-md">
                Mục tiêu nghề nghiệp
              </h2>
              <textarea
                className="w-full min-h-[120px] px-md py-sm rounded-xl bg-surface-container-low border border-outline-variant text-body-md focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-y"
                onChange={(event) => setCareerGoal(event.target.value)}
                placeholder="VD: Làm backend tại doanh nghiệp phần mềm"
                value={careerGoal}
              />
            </div>
          )}

          <div>
            <h2 className="font-headline-sm text-headline-sm font-semibold text-on-surface mb-md">
              Đổi mật khẩu
            </h2>
            <p className="text-body-sm text-on-surface-variant mb-md">
              Để trống nếu bạn không muốn thay đổi mật khẩu.
            </p>
            <Input
              autoComplete="new-password"
              className="w-full max-w-md px-md py-sm rounded-xl bg-surface-container-low border border-outline-variant text-body-md focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Mật khẩu mới (tối thiểu 6 ký tự)"
              type="password"
              value={password}
            />
          </div>

          <div className="flex justify-end gap-sm pt-md border-t border-outline-variant">
            <Button
              className="px-lg py-sm rounded-xl bg-primary text-on-primary font-label-md hover:opacity-90 transition-opacity disabled:opacity-60"
              disabled={saving || uploadingAvatar}
              type="submit"
            >
              {saving ? "Đang lưu..." : "Lưu thay đổi"}
            </Button>
          </div>
        </form>
      </div>

      <ToastStack onDismiss={dismiss} toasts={toasts} />
    </div>
  );
}
