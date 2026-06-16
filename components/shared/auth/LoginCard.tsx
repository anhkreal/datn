"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { APP_LOGO } from "@/lib/brand";
import { useAuth } from "@/context/AuthProvider";
import { HOME_SUPPORT_EMAIL } from "@/lib/homeContent";
import {
  FORGOT_PASSWORD_HINT,
  LMS_FULL_NAME,
  NO_PUBLIC_REGISTRATION,
} from "@/lib/uiCopy";

const IS_DEV = process.env.NODE_ENV === "development";

export function LoginCard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next");
  const { login, isAuthenticated, isLoading, user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showForgotHint, setShowForgotHint] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!isLoading && isAuthenticated && user) {
      const destination =
        nextPath &&
        nextPath.startsWith("/") &&
        !nextPath.startsWith("//") &&
        nextPath !== "/dang-nhap"
          ? nextPath
          : user.login_redirect;
      router.replace(destination);
    }
  }, [isAuthenticated, isLoading, nextPath, router, user]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    const formData = new FormData(event.currentTarget);
    const username = String(formData.get("username") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    const rememberMe = formData.get("remember_me") === "on";

    if (!username || !password) {
      setErrorMessage("Vui lòng nhập tên đăng nhập và mật khẩu.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      await login(username, password, rememberMe, nextPath);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Đăng nhập thất bại.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="login-card rounded-xl bg-surface-container-lowest p-xl">
        <div className="mb-lg flex flex-col items-center">
          <div className="relative mb-md h-16 w-[160px]">
            <Image
              alt="DUT LMS Logo"
              className="object-contain"
              fill
              sizes="160px"
              src={APP_LOGO}
            />
          </div>
          <h1 className="text-center font-headline-md text-headline-md text-primary">
            Đăng nhập hệ thống
          </h1>
          <p className="mt-xs text-center font-body-sm text-body-sm text-on-surface-variant">
            {LMS_FULL_NAME} · ĐH Bách Khoa Đà Nẵng
          </p>
        </div>

        <div
          className="mb-lg flex items-start gap-sm rounded-lg border border-primary/20 bg-primary-fixed/20 px-md py-sm text-body-sm text-on-surface-variant"
          role="note"
        >
          <span className="material-symbols-outlined shrink-0 text-[20px] text-primary">
            info
          </span>
          <p>
            {NO_PUBLIC_REGISTRATION}
          </p>
        </div>

        <form className="space-y-lg" onSubmit={handleSubmit}>
          {errorMessage && (
            <div className="rounded-lg border border-error/30 bg-error-container/20 px-md py-sm text-body-sm text-error">
              {errorMessage}
            </div>
          )}

          <div className="space-y-xs">
            <label
              className="font-label-md text-label-md text-on-surface-variant"
              htmlFor="username"
            >
              Tên tài khoản
            </label>
            <div className="group relative rounded-lg transition-all focus-within:ring-2 focus-within:ring-primary/20">
              <span className="material-symbols-outlined absolute left-md top-1/2 -translate-y-1/2 text-outline group-focus-within:text-primary">
                person
              </span>
              <Input
                autoComplete="username"
                className="w-full rounded-lg border border-outline-variant bg-surface py-md pl-[48px] pr-md outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary"
                id="username"
                name="username"
                placeholder="Mã số sinh viên, giảng viên hoặc email"
                type="text"
              />
            </div>
          </div>

          <div className="space-y-xs">
            <label
              className="font-label-md text-label-md text-on-surface-variant"
              htmlFor="password"
            >
              Mật khẩu
            </label>
            <div className="group relative rounded-lg transition-all focus-within:ring-2 focus-within:ring-primary/20">
              <span className="material-symbols-outlined absolute left-md top-1/2 -translate-y-1/2 text-outline group-focus-within:text-primary">
                lock
              </span>
              <Input
                autoComplete="current-password"
                className="w-full rounded-lg border border-outline-variant bg-surface py-md pl-[48px] pr-md outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary"
                id="password"
                name="password"
                placeholder="••••••••"
                type="password"
              />
            </div>
          </div>

          <div className="flex flex-col gap-sm py-xs sm:flex-row sm:items-center sm:justify-between">
            <label className="group flex cursor-pointer items-center gap-base">
              <input
                className="h-5 w-5 rounded border-outline-variant text-primary focus:ring-primary"
                name="remember_me"
                type="checkbox"
              />
              <span className="font-body-sm text-body-sm text-on-surface-variant transition-colors group-hover:text-on-surface">
                Ghi nhớ đăng nhập
              </span>
            </label>
            <button
              className="text-left font-label-md text-label-md text-secondary hover:underline sm:text-right"
              onClick={() => setShowForgotHint((open) => !open)}
              type="button"
            >
              Quên mật khẩu?
            </button>
          </div>

          {showForgotHint && (
            <div className="rounded-lg border border-outline-variant bg-surface-container-low px-md py-sm text-body-sm text-on-surface-variant">
              {FORGOT_PASSWORD_HINT}
            </div>
          )}

          <Button
            className="w-full rounded-lg bg-primary py-md font-headline-sm text-headline-sm text-on-primary shadow-sm transition-all hover:bg-primary-container hover:text-on-primary-container active:scale-[0.98]"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting ? (
              <span className="inline-flex items-center gap-xs">
                <span className="material-symbols-outlined animate-spin">
                  progress_activity
                </span>
                Đang xử lý...
              </span>
            ) : (
              "Đăng nhập"
            )}
          </Button>
        </form>

        {IS_DEV && (
          <div className="mt-lg rounded-lg bg-surface-container-low px-md py-sm text-body-sm text-on-surface-variant">
            <p className="mb-xs font-medium text-on-surface">Tài khoản demo (dev)</p>
            <p>Admin: ADMIN2026001</p>
            <p>Giảng viên: GV2026001</p>
            <p>Sinh viên: SV2026001</p>
            <p className="mt-xs">Mật khẩu: Dut@2026</p>
          </div>
        )}

        <div className="mt-xl border-t border-outline-variant pt-xl text-center">
          <Link
            className="group inline-flex items-center gap-xs font-label-md text-label-md text-on-surface-variant transition-colors hover:text-primary"
            href="/"
          >
            <span className="material-symbols-outlined text-[18px] transition-transform group-hover:-translate-x-1">
              arrow_back
            </span>
            Quay lại Trang chủ
          </Link>
        </div>
      </div>

      <div className="mt-md text-center">
        <p className="font-body-sm text-body-sm text-outline">
          Gặp khó khăn khi đăng nhập?{" "}
          <a
            className="font-medium text-secondary hover:underline"
            href={`mailto:${HOME_SUPPORT_EMAIL}`}
          >
            {HOME_SUPPORT_EMAIL}
          </a>
        </p>
      </div>
    </>
  );
}
