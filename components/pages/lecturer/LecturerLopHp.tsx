"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { Input } from "@/components/ui/Input";
import { ToastStack } from "@/components/ui/ToastStack";
import { useToast } from "@/hooks/useToast";
import {
  exportLecturerCourseSectionsCsv,
  fetchLecturerCourseSections,
  fetchLecturerSemesters,
} from "@/lib/api/lecturerCourseSections";
import type {
  LecturerCourseSection,
  Semester,
} from "@/lib/api/lecturerCourseSections.types";
import type { CourseSectionStatus } from "@/lib/api/courseSections.types";

function statusBadgeClass(status: CourseSectionStatus): string {
  switch (status) {
    case "in_progress":
      return "bg-tertiary-container/10 text-on-tertiary-container";
    case "ended":
      return "bg-surface-container-highest text-on-surface-variant";
    case "full":
      return "bg-error-container/20 text-error";
    default:
      return "bg-primary-fixed/20 text-on-primary-fixed-variant";
  }
}

export function LecturerLopHpContent() {
  const router = useRouter();
  const { toasts, showSuccess, showError, dismiss } = useToast();

  const [sections, setSections] = useState<LecturerCourseSection[]>([]);
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [pageSize] = useState(10);

  const [search, setSearch] = useState("");
  const [semesterFilter, setSemesterFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    void fetchLecturerSemesters()
      .then(setSemesters)
      .catch(() => setSemesters([]));
  }, []);

  const loadSections = useCallback(
    async (pageOverride?: number) => {
      const targetPage = pageOverride ?? page;
      setIsLoading(true);
      try {
        const data = await fetchLecturerCourseSections({
          q: search,
          semester: semesterFilter,
          status: statusFilter,
          page: targetPage,
          page_size: pageSize,
        });
        setSections(data.results);
        setCount(data.count);
        setTotalPages(data.total_pages);
        if (pageOverride !== undefined) setPage(pageOverride);
      } catch (err) {
        showError(err instanceof Error ? err.message : "Không thể tải danh sách lớp học phần.");
      } finally {
        setIsLoading(false);
      }
    },
    [page, pageSize, search, semesterFilter, showError, statusFilter],
  );

  useEffect(() => {
    void loadSections();
  }, [loadSections]);

  const handleSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setPage(1);
    void loadSections(1);
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      await exportLecturerCourseSectionsCsv({
        q: search,
        semester: semesterFilter,
        status: statusFilter,
      });
      showSuccess("Đã xuất danh sách lớp học phần.");
    } catch (err) {
      showError(err instanceof Error ? err.message : "Không thể xuất CSV.");
    } finally {
      setIsExporting(false);
    }
  };

  const start = count === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, count);

  return (
    <>
      <header className="mb-xl">
        <h2 className="font-headline-lg text-headline-lg font-bold text-primary mb-xs">
          Lớp học phần
        </h2>
        <p className="text-on-surface-variant font-body-md max-w-3xl">
          Các lớp bạn phụ trách theo học kỳ.
        </p>
      </header>

      <section className="bg-surface-container-lowest p-lg rounded-xl shadow-sm mb-lg flex flex-col lg:flex-row items-center justify-between gap-md border border-outline-variant/50">
        <form
          className="flex flex-wrap items-center gap-md w-full lg:w-auto"
          onSubmit={handleSearchSubmit}
        >
          <div className="relative min-w-[280px] flex-1 lg:flex-none">
            <span className="material-symbols-outlined absolute left-md top-1/2 -translate-y-1/2 text-outline">
              search
            </span>
            <Input
              className="w-full pl-xl pr-md py-sm border border-outline-variant rounded-lg focus:border-primary focus:ring-1 focus:ring-primary outline-none text-body-sm"
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm theo mã lớp, học phần, học kỳ..."
              value={search}
            />
          </div>

          <Select
            variant="filterWide"
            onChange={(e) => {
              setSemesterFilter(e.target.value);
              setPage(1);
            }}
            value={semesterFilter}
          >
            <option value="all">Tất cả học kỳ</option>
            {semesters.map((semester) => (
              <option key={semester.id} value={semester.code}>
                {semester.name}
              </option>
            ))}
          </Select>

          <Select
            variant="filter"
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            value={statusFilter}
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="not_started">Chưa bắt đầu</option>
            <option value="in_progress">Đang diễn ra</option>
            <option value="ended">Đã kết thúc</option>
            <option value="full">Lớp đã đầy</option>
          </Select>

          <Button
            className="px-md py-sm rounded-lg border border-outline-variant hover:bg-surface-container-high text-body-sm"
            type="submit"
          >
            Lọc
          </Button>
        </form>

        <Button
          className="flex items-center gap-xs px-lg py-sm bg-primary text-on-primary rounded-lg font-semibold hover:brightness-110 disabled:opacity-60"
          disabled={isExporting}
          onClick={() => void handleExport()}
          type="button"
        >
          <span className="material-symbols-outlined text-[18px]">download</span>
          {isExporting ? "Đang xuất..." : "Xuất CSV"}
        </Button>
      </section>

      <div className="bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant/50 overflow-hidden mb-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[960px]">
            <thead>
              <tr className="bg-surface-container-low text-primary font-bold border-b border-outline-variant">
                <th className="px-md py-md font-label-md">STT</th>
                <th className="px-md py-md font-label-md">Mã lớp học phần</th>
                <th className="px-md py-md font-label-md">Học phần / Lớp</th>
                <th className="px-md py-md font-label-md">Học kỳ</th>
                <th className="px-md py-md font-label-md text-center">Sĩ số</th>
                <th className="px-md py-md font-label-md">Trạng thái</th>
                <th className="px-md py-md font-label-md text-center">Hành động</th>
              </tr>
            </thead>
            <tbody className="text-on-surface-variant font-body-sm">
              {isLoading ? (
                <tr>
                  <td className="px-md py-xl text-center" colSpan={7}>
                    Đang tải dữ liệu...
                  </td>
                </tr>
              ) : sections.length === 0 ? (
                <tr>
                  <td className="px-md py-xl text-center" colSpan={7}>
                    Bạn chưa được phân công lớp học phần nào.
                  </td>
                </tr>
              ) : (
                sections.map((section, index) => (
                  <tr
                    className="hover:bg-surface-container-high transition-colors cursor-pointer"
                    key={section.id}
                    onClick={() => router.push(`/giang-vien/lop-hp/${section.id}`)}
                    title="Xem chi tiết lớp học phần"
                  >
                    <td className="px-md py-md">{String(start + index).padStart(2, "0")}</td>
                    <td className="px-md py-md font-mono font-semibold text-primary">
                      {section.code}
                    </td>
                    <td className="px-md py-md">
                      <p className="font-semibold text-on-surface">{section.display_title}</p>
                      <p className="text-body-sm text-on-surface-variant">
                        {section.subject_code} — {section.subject_name}
                      </p>
                    </td>
                    <td className="px-md py-md">{section.semester_name}</td>
                    <td className="px-md py-md text-center">
                      {section.enrolled_count}/{section.capacity}
                    </td>
                    <td className="px-md py-md">
                      <span
                        className={`inline-flex items-center gap-xs px-sm py-xs rounded-full text-[12px] font-bold ${statusBadgeClass(section.status)}`}
                      >
                        {section.status_label}
                      </span>
                    </td>
                    <td className="px-md py-md text-center">
                      <Link
                        className="inline-flex items-center gap-xs px-md py-xs rounded-lg bg-secondary text-on-secondary text-body-sm font-semibold hover:brightness-110"
                        href={`/giang-vien/lop-hp/${section.id}`}
                        onClick={(event) => event.stopPropagation()}
                      >
                        <span className="material-symbols-outlined text-[18px]">visibility</span>
                        Chi tiết
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <footer className="p-md bg-surface-container-low flex flex-col sm:flex-row items-center justify-between gap-md">
          <span className="text-body-sm text-on-surface-variant">
            Hiển thị {start} - {end} trong tổng số {count} lớp học phần
          </span>
          <div className="flex items-center gap-xs">
            <button
              className="p-sm rounded hover:bg-surface-container-highest disabled:opacity-30"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              type="button"
            >
              <span className="material-symbols-outlined">chevron_left</span>
            </button>
            <span className="px-sm text-body-sm">
              Trang {page}/{Math.max(totalPages, 1)}
            </span>
            <button
              className="p-sm rounded hover:bg-surface-container-highest disabled:opacity-30"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              type="button"
            >
              <span className="material-symbols-outlined">chevron_right</span>
            </button>
          </div>
        </footer>
      </div>

      <ToastStack onDismiss={dismiss} toasts={toasts} />
    </>
  );
}
