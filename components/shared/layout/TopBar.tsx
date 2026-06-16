"use client";

import { useRouter } from "next/navigation";
import { AppLogo } from "@/components/shared/layout/AppLogo";
import { StudentNotificationBell } from "@/components/shared/layout/StudentNotificationBell";
import { LecturerNotificationBell } from "@/components/shared/layout/LecturerNotificationBell";
import { UserMenu } from "@/components/shared/layout/UserMenu";
import { ThemeToggle } from "@/components/shared/theme/ThemeToggle";
import { Button } from "@/components/ui/Button";
import {
  getRoleLabel,
  getUserAvatar,
  getUserDisplayName,
  useAuth,
} from "@/context/AuthProvider";
import type { Role } from "@/lib/navigation";
import { ROLE_CONFIG } from "@/lib/navigation";
import { useExamRoomOptional } from "@/lib/examRoomContext";

function formatExamTimer(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

type TopBarVariant = "portal" | "learning" | "exam";

interface TopBarProps {
  role: Role;
  variant?: TopBarVariant;
  subtitle?: string;
  onClose?: () => void;
}

export function TopBar({
  role,
  variant = "portal",
  subtitle,
  onClose,
}: TopBarProps) {
  const router = useRouter();
  const { user } = useAuth();
  const config = ROLE_CONFIG[role];
  const displayName = getUserDisplayName(user, role);
  const avatar = getUserAvatar(user, role);
  const roleLabel = user ? getRoleLabel(user.role) : config.roleLabel;
  const examRoom = useExamRoomOptional();

  if (variant === "exam") {
    const timerLabel =
      examRoom?.remainingSeconds != null
        ? formatExamTimer(examRoom.remainingSeconds)
        : "--:--";

    return (
      <header className="portal-topbar fixed top-0 left-0 right-0 z-50 h-16 px-lg flex items-center justify-between bg-primary text-on-primary shadow-md">
        <div className="flex items-center gap-md min-w-0">
          <div className="w-9 h-9 rounded-lg bg-on-primary/15 flex items-center justify-center shrink-0">
            <span
              className="material-symbols-outlined text-on-primary"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              quiz
            </span>
          </div>
          <div className="min-w-0">
            <p className="font-headline-sm text-headline-sm font-bold truncate">
              {subtitle ?? "Phòng thi trực tuyến"}
            </p>
            <p className="text-xs text-on-primary/80 hidden sm:block">
              Giám sát đang hoạt động
            </p>
          </div>
        </div>
        <div className="flex items-center gap-sm shrink-0">
          <span className="material-symbols-outlined text-tertiary-fixed-dim">
            shield
          </span>
          <span className="font-label-md text-label-md whitespace-nowrap">
            Còn lại: {timerLabel}
          </span>
        </div>
      </header>
    );
  }

  return (
    <header className="portal-topbar fixed top-0 left-0 right-0 z-50 h-16 px-lg flex items-center justify-between gap-md bg-surface-container-lowest/95 backdrop-blur-md border-b border-outline-variant shadow-sm">
      <div className="flex items-center gap-md min-w-0">
        <AppLogo href={config.homeRoute} size="sm" />
        <div className="hidden lg:block border-l border-outline-variant pl-md">
          <p className="font-label-md text-label-md font-semibold text-primary leading-tight">
            {config.portalLabel}
          </p>
          {subtitle && (
            <p className="text-xs text-on-surface-variant truncate max-w-[200px]">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-xs shrink-0 ml-auto">
        <ThemeToggle />
        {role === "student" && <StudentNotificationBell />}
        {role === "lecturer" && <LecturerNotificationBell />}
        <UserMenu
          avatar={avatar}
          name={displayName}
          roleLabel={roleLabel}
        />
        {variant === "learning" && (
          <Button
            className="ml-xs p-sm rounded-full text-error hover:bg-error-container transition-colors"
            onClick={onClose ?? (() => router.push("/hoc-vien/khoa-hoc"))}
            title="Thoát"
            type="button"
          >
            <span className="material-symbols-outlined">close</span>
          </Button>
        )}
      </div>
    </header>
  );
}
