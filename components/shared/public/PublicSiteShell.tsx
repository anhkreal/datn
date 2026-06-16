"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { AppLogo } from "@/components/shared/layout/AppLogo";
import { ThemeToggle } from "@/components/shared/theme/ThemeToggle";
import { Button } from "@/components/ui/Button";
import {
  HOME_NAV,
  HOME_SUPPORT_EMAIL,
  HOME_SUPPORT_PHONE,
} from "@/lib/homeContent";
import { INSTITUTION_NAME, LOGIN_CTA } from "@/lib/uiCopy";

interface PublicSiteHeaderProps {
  showNav?: boolean;
  showLogin?: boolean;
}

export function PublicSiteHeader({
  showNav = true,
  showLogin = true,
}: PublicSiteHeaderProps) {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="home-header sticky top-0 z-50 w-full border-b border-outline-variant shadow-sm backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-container-max items-center gap-md px-gutter">
        <div className="flex min-w-0 shrink-0 items-center gap-sm">
          <AppLogo href="/" size="md" />
          <span className="hidden border-l border-outline-variant pl-sm text-xs text-on-surface-variant xl:inline">
            Cổng LMS · {INSTITUTION_NAME}
          </span>
        </div>

        {showNav && (
          <nav className="hidden flex-1 items-center justify-center gap-lg lg:flex">
            {HOME_NAV.map((item) => (
              <Link
                key={item.href}
                className="font-label-md text-label-md text-on-surface-variant transition-colors hover:text-primary"
                href={item.href}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        )}

        <div className="ml-auto flex items-center gap-xs sm:gap-sm">
          <ThemeToggle />
          {showLogin && (
            <Button
              className="home-brand-btn hidden rounded-lg px-lg py-2 font-label-md text-label-md transition-all sm:inline-flex"
              onClick={() => router.push("/dang-nhap")}
              title={LOGIN_CTA}
              type="button"
            >
              <span className="material-symbols-outlined mr-xs text-[18px]">
                login
              </span>
              {LOGIN_CTA}
            </Button>
          )}
          {showNav && (
            <Button
              aria-expanded={mobileOpen}
              aria-label="Mở menu"
              className="inline-flex rounded-full p-sm text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-primary lg:hidden"
              onClick={() => setMobileOpen((open) => !open)}
              type="button"
            >
              <span className="material-symbols-outlined text-[24px]">
                {mobileOpen ? "close" : "menu"}
              </span>
            </Button>
          )}
        </div>
      </div>

      {showNav && mobileOpen && (
        <div className="border-t border-outline-variant bg-surface-container-lowest px-gutter py-md lg:hidden">
          <nav className="grid gap-sm">
            {HOME_NAV.map((item) => (
              <Link
                key={item.href}
                className="rounded-xl px-md py-sm font-label-md text-label-md text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-primary"
                href={item.href}
                onClick={() => setMobileOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            {showLogin && (
              <Button
                className="home-brand-btn mt-sm rounded-lg px-md py-sm font-label-md text-label-md"
                onClick={() => router.push("/dang-nhap")}
                type="button"
              >
                {LOGIN_CTA}
              </Button>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

export function PublicSiteFooter() {
  const footerLinks = {
    portal: [
      { label: "Bắt đầu", href: "/#bat-dau" },
      { label: "Lớp học phần", href: "/#lop-hoc-phan" },
      { label: "Câu hỏi thường gặp", href: "/#huong-dan" },
      { label: "Đăng nhập", href: "/dang-nhap" },
    ],
    support: [
      {
        label: "Phòng Đào tạo",
        href: "https://dut.udn.vn",
        external: true,
      },
      { label: "Hỗ trợ & FAQ", href: "/#huong-dan" },
    ],
  } as const;

  return (
    <footer className="home-footer mt-xxl w-full">
      <div className="mx-auto grid max-w-container-max grid-cols-1 gap-xl px-gutter py-xxl md:grid-cols-4">
        <div className="space-y-md">
          <AppLogo
            href="/"
            showText={false}
            size="md"
            textClassName="text-[var(--home-footer-fg)]"
          />
          <p className="home-footer-muted font-body-sm text-body-sm">
            Hệ thống LMS của {INSTITUTION_NAME}.
          </p>
        </div>

        <div className="space-y-lg">
          <h4 className="font-headline-sm text-headline-sm text-secondary-fixed">
            Cổng LMS
          </h4>
          <nav className="flex flex-col gap-sm">
            {footerLinks.portal.map((item) => (
              <Link
                key={item.label}
                className="home-footer-muted font-body-md text-body-md transition-opacity hover:opacity-100 hover:underline"
                href={item.href}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="space-y-lg">
          <h4 className="font-headline-sm text-headline-sm text-secondary-fixed">
            Hỗ trợ học vụ
          </h4>
          <nav className="flex flex-col gap-sm">
            {footerLinks.support.map((item) =>
              "external" in item && item.external ? (
                <a
                  key={item.label}
                  className="home-footer-muted font-body-md text-body-md transition-opacity hover:opacity-100 hover:underline"
                  href={item.href}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.label}
                  className="home-footer-muted font-body-md text-body-md transition-opacity hover:opacity-100 hover:underline"
                  href={item.href}
                >
                  {item.label}
                </Link>
              ),
            )}
          </nav>
        </div>

        <div className="space-y-lg">
          <h4 className="font-headline-sm text-headline-sm text-secondary-fixed">
            Liên hệ
          </h4>
          <ul className="home-footer-muted flex flex-col gap-sm font-body-md text-body-md">
            <li className="flex items-start gap-xs">
              <span className="material-symbols-outlined text-[20px]">mail</span>
              <a
                className="hover:underline"
                href={`mailto:${HOME_SUPPORT_EMAIL}`}
              >
                {HOME_SUPPORT_EMAIL}
              </a>
            </li>
            <li className="flex items-start gap-xs">
              <span className="material-symbols-outlined text-[20px]">call</span>
              <span>{HOME_SUPPORT_PHONE} — Phòng Đào tạo</span>
            </li>
            <li className="flex items-start gap-xs">
              <span className="material-symbols-outlined text-[20px]">
                location_on
              </span>
              54 Nguyễn Lương Bằng, Liên chiểu, Đà Nẵng
            </li>
          </ul>
        </div>
      </div>

      <div className="home-footer-border mx-auto max-w-container-max border-t px-gutter py-lg text-center">
        <p className="home-footer-muted font-body-sm text-body-sm">
          © {new Date().getFullYear()} DUT LMS · {INSTITUTION_NAME}
        </p>
      </div>
    </footer>
  );
}

interface PublicSiteLayoutProps {
  children: ReactNode;
  showNav?: boolean;
  showLogin?: boolean;
  showFooter?: boolean;
}

export function PublicSiteLayout({
  children,
  showNav = true,
  showLogin = true,
  showFooter = true,
}: PublicSiteLayoutProps) {
  return (
    <div className="home-shell min-h-screen font-body-md text-on-surface">
      <PublicSiteHeader showLogin={showLogin} showNav={showNav} />
      {children}
      {showFooter && <PublicSiteFooter />}
    </div>
  );
}
