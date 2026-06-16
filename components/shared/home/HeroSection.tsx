"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { HeroVisual } from "@/components/shared/home/HeroVisual";
import { usePublicHomepage } from "@/hooks/usePublicHomepage";
import { HOME_SUPPORT_EMAIL } from "@/lib/homeContent";
import { INSTITUTION_NAME, LOGIN_CTA, NO_PUBLIC_REGISTRATION } from "@/lib/uiCopy";

export function HeroSection() {
  const router = useRouter();
  const { stats, semester, isLoading, statsUnavailable } = usePublicHomepage();

  return (
    <section className="home-hero relative overflow-hidden px-gutter pb-xl pt-xl md:pb-xxl md:pt-xxl">
      <div className="mx-auto grid max-w-container-max grid-cols-1 items-center gap-xl lg:grid-cols-2">
        <div className="order-2 space-y-lg lg:order-1">
          <div className="inline-flex items-center gap-xs rounded-full border border-outline-variant bg-surface-container-low px-md py-1 font-label-md text-label-md text-primary">
            <span
              className="material-symbols-outlined text-[18px]"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              domain
            </span>
            <span>
              {semester
                ? `Học kỳ ${semester.name} · ĐH Bách Khoa Đà Nẵng`
                : `Cổng LMS · ${INSTITUTION_NAME}`}
            </span>
          </div>

          <div className="space-y-md">
            <h1 className="font-display-lg text-display-lg text-on-surface md:text-[48px] md:leading-[56px]">
              LMS{" "}
              <span className="text-primary">ĐH Bách Khoa Đà Nẵng</span>
              <span className="block text-[0.85em] font-headline-lg text-on-surface-variant md:mt-xs">
                {INSTITUTION_NAME}
              </span>
            </h1>
            <p className="max-w-[576px] font-body-lg text-body-lg text-on-surface-variant">
              Học liệu, lớp học phần, thi và điểm cho sinh viên, giảng viên và
              cán bộ đào tạo.
            </p>
          </div>

          <div className="space-y-sm">
            <Button
              className="home-brand-btn flex w-full items-center justify-center gap-md rounded-xl px-xxl py-4 font-headline-sm text-headline-sm shadow-lg transition-all active:scale-[0.98] sm:w-auto"
              onClick={() => router.push("/dang-nhap")}
              type="button"
            >
              {LOGIN_CTA}
              <span className="material-symbols-outlined">login</span>
            </Button>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              {NO_PUBLIC_REGISTRATION} Quên mật khẩu:{" "}
              <a
                className="font-medium text-primary hover:underline"
                href={`mailto:${HOME_SUPPORT_EMAIL}`}
              >
                liên hệ Phòng Đào tạo
              </a>
            </p>
          </div>

          {!statsUnavailable && (
            <div className="grid grid-cols-2 gap-sm pt-md sm:grid-cols-4">
              {isLoading
                ? Array.from({ length: 4 }).map((_, index) => (
                    <div
                      key={index}
                      className="home-stat-card animate-pulse rounded-2xl px-md py-sm text-center"
                    >
                      <div className="mx-auto mb-xs h-6 w-12 rounded bg-surface-container-high" />
                      <div className="mx-auto h-3 w-16 rounded bg-surface-container-high" />
                    </div>
                  ))
                : stats.map((stat) => (
                    <div
                      key={stat.label}
                      className="home-stat-card rounded-2xl px-md py-sm text-center"
                    >
                      <p className="font-headline-sm text-headline-sm font-bold text-primary">
                        {stat.value}
                      </p>
                      <p className="text-xs text-on-surface-variant">
                        {stat.label}
                      </p>
                    </div>
                  ))}
            </div>
          )}
        </div>

        <div className="order-1 hidden lg:order-2 lg:block">
          <HeroVisual />
        </div>
      </div>
    </section>
  );
}
