"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { usePublicHomepage } from "@/hooks/usePublicHomepage";
import { LOGIN_CTA } from "@/lib/uiCopy";

function formatEnrollment(enrolled: number, capacity: number) {
  return `${new Intl.NumberFormat("vi-VN").format(enrolled)}/${new Intl.NumberFormat("vi-VN").format(capacity)} SV`;
}

export function ActiveSectionsSection() {
  const router = useRouter();
  const { highlights, semester, isLoading } = usePublicHomepage();

  return (
    <section className="bg-surface px-gutter py-xxl" id="lop-hoc-phan">
      <div className="mx-auto max-w-container-max">
        <div className="mb-lg max-w-2xl space-y-xs">
          <h2 className="font-headline-lg text-headline-lg text-on-surface">
            Lớp học phần học kỳ hiện tại{" "}
            <span className="font-body-md text-body-md font-normal text-on-surface-variant">
              (xem trước)
            </span>
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant">
            {semester
              ? `Học kỳ ${semester.name} (${semester.academic_year}).`
              : "Thông tin công khai về các lớp học phần trong hệ thống."}
          </p>
        </div>

        <div
          className="mb-xl flex flex-col gap-sm rounded-xl border border-primary/20 bg-primary-fixed/30 px-lg py-md sm:flex-row sm:items-center sm:justify-between"
          role="note"
        >
          <div className="flex items-start gap-sm">
            <span className="material-symbols-outlined shrink-0 text-[22px] text-primary">
              info
            </span>
            <p className="font-body-sm text-body-sm text-on-surface">
              Đây chỉ là thông tin xem trước,{" "}
              <strong>không phải trang đăng ký học phần</strong>. Sinh viên cần
              đăng nhập để xem lớp đã được gán.
            </p>
          </div>
          <Button
            className="home-brand-btn shrink-0 rounded-lg px-lg py-sm font-label-md text-label-md"
            onClick={() => router.push("/dang-nhap")}
            type="button"
          >
            {LOGIN_CTA}
          </Button>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-md sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="h-44 animate-pulse rounded-xl border border-outline-variant bg-surface-container-low"
              />
            ))}
          </div>
        ) : highlights.length === 0 ? (
          <div className="rounded-xl border border-dashed border-outline-variant bg-surface-container-low px-lg py-xl text-center">
            <span className="material-symbols-outlined mb-sm text-[32px] text-outline">
              class
            </span>
            <p className="font-body-md text-body-md text-on-surface">
              Chưa có lớp học phần công khai
            </p>
            <p className="mt-xs font-body-sm text-body-sm text-on-surface-variant">
              {semester
                ? `Học kỳ ${semester.name} chưa có lớp công khai.`
                : "Chưa có học kỳ hiện tại hoặc chưa có dữ liệu."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-md sm:grid-cols-2 lg:grid-cols-3">
            {highlights.map((section) => (
              <article
                key={section.code}
                className="home-feature-card relative overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest p-lg"
              >
                <div className="mb-sm flex items-start justify-between gap-sm">
                  <span className="rounded bg-primary/10 px-sm py-xs text-xs font-bold uppercase text-primary">
                    {section.subject_code}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-surface-container-high px-sm py-xs text-xs font-medium text-on-surface-variant">
                    <span className="material-symbols-outlined text-[14px]">
                      lock
                    </span>
                    Cần đăng nhập
                  </span>
                </div>
                <h3 className="line-clamp-2 font-headline-sm text-headline-sm text-on-surface">
                  {section.subject_name}
                </h3>
                <p className="mt-xs text-body-sm text-on-surface-variant">
                  Mã lớp học phần: {section.code}
                  {section.status_label && (
                    <span className="ml-sm text-outline">
                      · {section.status_label}
                    </span>
                  )}
                </p>
                <div className="mt-md space-y-xs text-body-sm text-on-surface-variant">
                  <p className="flex items-center gap-xs">
                    <span className="material-symbols-outlined text-[18px]">
                      person
                    </span>
                    {section.lecturer_name || "Chưa phân công giảng viên"}
                  </p>
                  <p className="flex items-center gap-xs">
                    <span className="material-symbols-outlined text-[18px]">
                      groups
                    </span>
                    {formatEnrollment(section.enrolled_count, section.capacity)}
                  </p>
                  {section.credits != null && (
                    <p className="flex items-center gap-xs">
                      <span className="material-symbols-outlined text-[18px]">
                        school
                      </span>
                      {section.credits} tín chỉ
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
