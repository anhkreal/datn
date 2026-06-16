"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ToastStack } from "@/components/ui/ToastStack";
import { useToast } from "@/hooks/useToast";
import { EMPTY_LIST } from "@/lib/uiCopy";
import { fetchLecturerDashboard } from "@/lib/api/lecturerDashboard";
import type {
  LecturerDashboardResponse,
  LecturerDashboardSection,
} from "@/lib/api/lecturerDashboard.types";
import type { StudentReportRow, StudentReportType } from "@/lib/api/lecturerStudentReports.types";

function sectionStatusClass(status: string): string {
  switch (status) {
    case "in_progress":
      return "bg-tertiary-fixed text-on-tertiary-fixed-variant";
    case "ended":
      return "bg-surface-variant text-on-surface-variant";
    case "full":
      return "bg-error-container/20 text-error";
    default:
      return "bg-primary-fixed/20 text-on-primary-fixed-variant";
  }
}

function reportTypeIcon(type: StudentReportType): string {
  switch (type) {
    case "quiz_error":
      return "quiz";
    case "lecture_error":
      return "menu_book";
    default:
      return "feedback";
  }
}

function reportTypeClass(type: StudentReportType): string {
  switch (type) {
    case "quiz_error":
      return "text-[#E65100]";
    case "lecture_error":
      return "text-primary";
    default:
      return "text-on-tertiary-container";
  }
}

function formatRelativeTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  const diffMs = Date.now() - date.getTime();
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  if (hours < 1) return "Vừa xong";
  if (hours < 24) return `${hours} giờ trước`;
  const days = Math.floor(hours / 24);
  return `${days} ngày trước`;
}

export function LecturerDashboardContent() {
  const router = useRouter();
  const { toasts, showError, dismiss } = useToast();

  const [dashboard, setDashboard] = useState<LecturerDashboardResponse | null>(null);
  const [sectionSearch, setSectionSearch] = useState("");
  const [reportTypeFilter, setReportTypeFilter] = useState<StudentReportType | "all">("all");
  const [isLoading, setIsLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await fetchLecturerDashboard({
        q: sectionSearch,
        report_type: reportTypeFilter,
      });
      setDashboard(data);
    } catch (err) {
      showError(err instanceof Error ? err.message : "Không thể tải bảng điều khiển.");
    } finally {
      setIsLoading(false);
    }
  }, [reportTypeFilter, sectionSearch, showError]);

  useEffect(() => {
    void loadDashboard();
  }, [reportTypeFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSectionSearch = () => {
    void loadDashboard();
  };

  const summary = dashboard?.summary;
  const sections = dashboard?.course_sections ?? [];
  const reports = dashboard?.recent_reports ?? [];

  return (
    <div className="page-content flex flex-col gap-lg">
      <ToastStack toasts={toasts} onDismiss={dismiss} />

      <div className="flex flex-col justify-between gap-md md:flex-row md:items-center">
        <h1 className="font-display-lg font-bold tracking-tight text-primary">
          Trang chủ giảng viên
        </h1>
        <div className="flex items-center gap-sm">
          <span className="font-body-sm text-on-surface-variant">
            {dashboard?.semester?.label ?? "Chưa có học kỳ hiện tại"}
          </span>
          <span className="material-symbols-outlined text-primary">calendar_month</span>
        </div>
      </div>

      {summary && (
        <div className="grid grid-cols-1 gap-lg sm:grid-cols-2 lg:grid-cols-4">
          <SummaryCard
            label="Lớp học phần đảm nhiệm"
            value={summary.course_section_count}
            icon="school"
            tone="primary"
          />
          <SummaryCard
            label="Tổng số sinh viên"
            value={summary.total_students}
            icon="group"
            tone="secondary"
          />
          <SummaryCard
            label="Báo cáo lỗi chưa xử lý"
            value={summary.pending_reports_count}
            icon="warning"
            tone="warning"
            href="/giang-vien/bao-cao"
          />
          <SummaryCard
            label="Cảnh báo vi phạm mới"
            value={summary.recent_violations_24h}
            icon="gavel"
            tone="error"
            href="/giang-vien/nhat-ky"
          />
        </div>
      )}

      <section className="overflow-hidden rounded-xl border border-outline-variant/50 bg-surface-container-lowest shadow-sm">
        <div className="flex flex-col justify-between gap-md border-b border-outline-variant/20 p-lg md:flex-row md:items-center">
          <div>
            <h3 className="font-headline-sm text-primary">Lớp học phần của tôi</h3>
            <p className="font-body-sm text-on-surface-variant">Danh sách lớp học phần học kỳ hiện tại</p>
          </div>
          <div className="relative w-full md:w-72">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-sm text-on-surface-variant">
              search
            </span>
            <Input
              className="border-none bg-surface-container-low py-1.5 pl-9 text-body-sm"
              placeholder="Tìm mã lớp..."
              value={sectionSearch}
              onChange={(event) => setSectionSearch(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") handleSectionSearch();
              }}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-surface-container-low font-body-sm font-semibold text-on-surface-variant">
                <th className="px-lg py-md">STT</th>
                <th className="px-lg py-md">Mã lớp học phần</th>
                <th className="px-lg py-md">Tên môn học</th>
                <th className="px-lg py-md text-center">Sinh viên</th>
                <th className="px-lg py-md text-center">Học liệu</th>
                <th className="px-lg py-md">Trạng thái</th>
                <th className="px-lg py-md text-right">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/10 font-body-sm">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-lg py-xl text-center text-on-surface-variant">
                    Đang tải dữ liệu...
                  </td>
                </tr>
              ) : sections.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-lg py-xl text-center text-on-surface-variant">
                    {EMPTY_LIST.class}
                  </td>
                </tr>
              ) : (
                sections.map((section) => (
                  <SectionRow key={section.id} section={section} router={router} />
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mb-xxl overflow-hidden rounded-xl border border-outline-variant/50 bg-surface-container-lowest shadow-sm">
        <div className="flex flex-col justify-between gap-md border-b border-outline-variant/20 p-lg md:flex-row md:items-center">
          <div>
            <h3 className="font-headline-sm text-primary">Báo cáo từ sinh viên</h3>
            <p className="font-body-sm text-on-surface-variant">
              Báo cáo lỗi nội dung bài giảng &amp; Quiz mới nhận
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-xs">
            {[
              { value: "all", label: "Tất cả" },
              { value: "lecture_error", label: "Lỗi tài liệu" },
              { value: "quiz_error", label: "Lỗi câu hỏi Quiz" },
            ].map((option) => (
              <button
                key={option.value}
                type="button"
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                  reportTypeFilter === option.value
                    ? "bg-primary text-on-primary"
                    : "bg-surface-container hover:bg-surface-container-high"
                }`}
                onClick={() => setReportTypeFilter(option.value as StudentReportType | "all")}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-surface-container-low font-body-sm font-semibold text-on-surface-variant">
                <th className="px-lg py-md">STT</th>
                <th className="px-lg py-md">Sinh viên gửi</th>
                <th className="px-lg py-md">Loại báo cáo</th>
                <th className="px-lg py-md">Nội dung phản hồi</th>
                <th className="px-lg py-md">Thời gian gửi</th>
                <th className="px-lg py-md text-right">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/10 font-body-sm">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-lg py-xl text-center text-on-surface-variant">
                    Đang tải dữ liệu...
                  </td>
                </tr>
              ) : reports.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-lg py-xl text-center text-on-surface-variant">
                    Không có báo cáo chưa xử lý.
                  </td>
                </tr>
              ) : (
                reports.map((report, index) => (
                  <ReportRow key={report.id} report={report} index={index} />
                ))
              )}
            </tbody>
          </table>
        </div>

        {reports.length > 0 && (
          <div className="border-t border-outline-variant/20 p-lg text-right">
            <Link href="/giang-vien/bao-cao" className="font-label-md text-label-md font-semibold text-primary hover:underline">
              Xem tất cả báo cáo
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  icon,
  tone,
  href,
}: {
  label: string;
  value: number;
  icon: string;
  tone: "primary" | "secondary" | "warning" | "error";
  href?: string;
}) {
  const content = (
    <div
      className={`flex items-center justify-between rounded-xl border p-lg shadow-sm transition-shadow hover:shadow-md ${
        tone === "warning"
          ? "border-[#FFD54F]/30 bg-[#FFF8E1] dark:bg-tertiary-container/30"
          : tone === "error"
            ? "border-error/20 bg-error-container/20"
            : "border-outline-variant/50 bg-surface-container-lowest"
      }`}
    >
      <div>
        <p
          className={`font-label-md ${
            tone === "warning" ? "text-[#E65100]" : tone === "error" ? "text-error" : "text-on-surface-variant"
          }`}
        >
          {label}
        </p>
        <p
          className={`mt-1 font-headline-lg ${
            tone === "warning" ? "text-[#E65100]" : tone === "error" ? "text-error" : "text-primary"
          }`}
        >
          {value}
        </p>
      </div>
      <div
        className={`flex h-12 w-12 items-center justify-center rounded-full ${
          tone === "warning"
            ? "bg-[#FFFDE7]"
            : tone === "error"
              ? "bg-error-container"
              : tone === "secondary"
                ? "bg-secondary-container/20"
                : "bg-primary-container/20"
        }`}
      >
        <span
          className={`material-symbols-outlined ${
            tone === "warning" ? "text-[#FBC02D]" : tone === "error" ? "text-error" : tone === "secondary" ? "text-secondary" : "text-primary"
          }`}
        >
          {icon}
        </span>
      </div>
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="block">
        {content}
      </Link>
    );
  }
  return content;
}

function SectionRow({
  section,
  router,
}: {
  section: LecturerDashboardSection;
  router: ReturnType<typeof useRouter>;
}) {
  return (
    <tr className="transition-colors hover:bg-surface-container-low/50">
      <td className="px-lg py-md">{section.index}</td>
      <td className="px-lg py-md font-medium text-primary">{section.code}</td>
      <td className="px-lg py-md">{section.subject_name}</td>
      <td className="px-lg py-md text-center">{section.enrolled_count}</td>
      <td className="px-lg py-md text-center">{section.materials_label}</td>
      <td className="px-lg py-md">
        <span
          className={`rounded-full px-2 py-1 text-[10px] font-bold uppercase ${sectionStatusClass(section.status)}`}
        >
          {section.status_label}
        </span>
      </td>
      <td className="px-lg py-md">
        <div className="flex justify-end gap-sm">
          <button
            type="button"
            className="rounded p-1.5 text-primary transition-colors hover:bg-primary-container/20"
            title="Vào lớp"
            onClick={() => router.push(`/giang-vien/lop-hp/${section.id}`)}
          >
            <span className="material-symbols-outlined">login</span>
          </button>
          <button
            type="button"
            className="rounded p-1.5 text-secondary transition-colors hover:bg-secondary-container/20"
            title="Học liệu"
            onClick={() => router.push(`/giang-vien/hoc-lieu/${section.teaching_course_id}`)}
          >
            <span className="material-symbols-outlined">edit</span>
          </button>
        </div>
      </td>
    </tr>
  );
}

function ReportRow({ report, index }: { report: StudentReportRow; index: number }) {
  return (
    <tr className="transition-colors hover:bg-surface-container-low/50">
      <td className="px-lg py-md">{index + 1}</td>
      <td className="px-lg py-md">
        <div className="flex items-center gap-sm">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-container-high text-[10px] font-bold">
            {report.student_initials}
          </div>
          <div>
            <p className="font-medium">{report.student_name}</p>
            <p className="text-[10px] text-on-surface-variant">MSSV: {report.student_code}</p>
          </div>
        </div>
      </td>
      <td className="px-lg py-md">
        <span className={`flex items-center gap-xs ${reportTypeClass(report.type)}`}>
          <span className="material-symbols-outlined text-sm">{reportTypeIcon(report.type)}</span>
          {report.type_label}
        </span>
      </td>
      <td className="max-w-xs truncate px-lg py-md italic">&quot;{report.content_preview}&quot;</td>
      <td className="px-lg py-md text-on-surface-variant">{formatRelativeTime(report.submitted_at)}</td>
      <td className="px-lg py-md text-right">
        <Link href="/giang-vien/bao-cao" className="text-xs font-semibold text-primary hover:underline">
          Xem chi tiết để sửa lỗi
        </Link>
      </td>
    </tr>
  );
}
