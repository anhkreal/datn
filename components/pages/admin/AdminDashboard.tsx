"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { ToastStack } from "@/components/ui/ToastStack";
import { useToast } from "@/hooks/useToast";
import { fetchAdminDashboard } from "@/lib/api/adminDashboard";
import type {
  AdminDashboardData,
  DashboardCourseSection,
  DashboardImportJob,
} from "@/lib/api/adminDashboard.types";
import { fetchSemesters } from "@/lib/api/courseSections";
import type { Semester } from "@/lib/api/courseSections.types";

function formatGrowth(value: number | null): string {
  if (value === null) return "Chưa có dữ liệu so sánh";
  if (value > 0) return `+${value}% so với tháng trước`;
  if (value < 0) return `${value}% so với tháng trước`;
  return "Không đổi so với tháng trước";
}

function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const time = date.toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const day = date.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
  return `${time} - ${day}`;
}

function importStatusLabel(status: string): string {
  switch (status) {
    case "success":
      return "Thành công";
    case "failed":
      return "Thất bại";
    case "processing":
      return "Đang xử lý";
    default:
      return "Chờ xử lý";
  }
}

function StatCard({
  title,
  value,
  subtitle,
  icon,
  tone = "primary",
  onClick,
}: {
  title: string;
  value: string | number;
  subtitle: React.ReactNode;
  icon: string;
  tone?: "primary" | "secondary" | "tertiary" | "error";
  onClick?: () => void;
}) {
  const toneClasses = {
    primary: "text-primary",
    secondary: "text-secondary",
    tertiary: "text-on-tertiary-container",
    error: "text-error",
  };

  const cardClass =
    tone === "error"
      ? "bg-error-container border-error"
      : "bg-surface-container-lowest border-outline-variant";

  return (
    <button
      className={`${cardClass} p-lg rounded-xl shadow-sm border hover:shadow-md transition-shadow text-left w-full ${
        onClick ? "cursor-pointer" : "cursor-default"
      }`}
      onClick={onClick}
      type="button"
    >
      <div className="flex items-center justify-between mb-sm">
        <span
          className={`font-label-md ${tone === "error" ? "text-on-error-container font-bold" : "text-on-surface-variant"}`}
        >
          {title}
        </span>
        <span className={`material-symbols-outlined ${toneClasses[tone]}`}>{icon}</span>
      </div>
      <div className={`font-display-lg text-display-lg ${toneClasses[tone]}`}>{value}</div>
      <div
        className={`mt-xs text-body-sm flex items-center gap-xs ${
          tone === "error" ? "text-error font-medium" : "text-on-surface-variant"
        }`}
      >
        {subtitle}
      </div>
    </button>
  );
}

function SectionStatusBadge({ label }: { label: string }) {
  return (
    <span className="px-sm py-xs rounded-full text-[12px] font-bold bg-surface-container-high text-on-surface-variant">
      {label}
    </span>
  );
}

export function AdminDashboardContent() {
  const router = useRouter();
  const { toasts, showError, dismiss } = useToast();

  const [dashboard, setDashboard] = useState<AdminDashboardData | null>(null);
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [semesterFilter, setSemesterFilter] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    void fetchSemesters()
      .then(setSemesters)
      .catch(() => setSemesters([]));
  }, []);

  useEffect(() => {
    if (semesters.length === 0) return;
    const current = semesters.find((item) => item.is_current) ?? semesters[0];
    setSemesterFilter((prev) => prev || current.code);
  }, [semesters]);

  const loadDashboard = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await fetchAdminDashboard({
        semester: semesterFilter || undefined,
      });
      setDashboard(data);
    } catch (err) {
      showError(err instanceof Error ? err.message : "Không thể tải bảng điều khiển.");
    } finally {
      setIsLoading(false);
    }
  }, [semesterFilter, showError]);

  useEffect(() => {
    if (!semesterFilter) return;
    void loadDashboard();
  }, [loadDashboard, semesterFilter]);

  const overview = dashboard?.overview;
  const quickStats = dashboard?.quick_stats;
  const sections = dashboard?.recent_course_sections ?? [];
  const imports = dashboard?.recent_import_jobs ?? [];

  const semesterLabel = overview?.current_semester
    ? `${overview.current_semester.name} (${overview.current_semester.code})`
    : "—";

  return (
    <div className="page-inner">
      <ToastStack onDismiss={dismiss} toasts={toasts} />

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-md mb-xl">
        <div>
          <h2 className="font-headline-lg text-headline-lg font-bold text-primary tracking-tight">
            Tổng quan
          </h2>
          <p className="text-body-md text-on-surface-variant mt-xs">
            Số liệu học kỳ hiện tại
            {overview?.current_semester ? ` (${semesterLabel})` : ""}.
          </p>
        </div>
        <div className="flex flex-wrap gap-md">
          <Button
            className="bg-primary text-on-primary px-lg py-sm rounded-lg font-bold flex items-center gap-sm hover:opacity-90 transition-all shadow-md"
            onClick={() => router.push("/admin/import-csv")}
            type="button"
          >
            <span className="material-symbols-outlined">upload</span>
            Nhập danh sách bằng file CSV
          </Button>
          <Button
            className="border border-primary text-primary px-lg py-sm rounded-lg font-bold flex items-center gap-sm hover:bg-primary-fixed transition-all"
            onClick={() => router.push("/admin/hoc-phan")}
            type="button"
          >
            <span className="material-symbols-outlined">edit</span>
            Quản lý học phần
          </Button>
        </div>
      </div>

      {isLoading && !dashboard ? (
        <div className="py-xxl text-center text-on-surface-variant">Đang tải dữ liệu...</div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-lg mb-lg">
            <StatCard
              icon="group"
              subtitle={
                <>
                  <span className="material-symbols-outlined text-[16px]">trending_up</span>
                  <span>{formatGrowth(overview?.accounts_growth_percent ?? null)}</span>
                </>
              }
              title="Tổng số tài khoản"
              tone="primary"
              value={overview?.total_accounts ?? "—"}
              onClick={() => router.push("/admin/tai-khoan")}
            />
            <StatCard
              icon="class"
              subtitle={
                <>
                  <span className="material-symbols-outlined text-[16px]">school</span>
                  <span>
                    {overview?.open_course_sections ?? 0} đang mở /{" "}
                    {overview?.total_course_sections ?? 0} lớp
                  </span>
                </>
              }
              title="Lớp học phần"
              tone="secondary"
              value={overview?.open_course_sections ?? "—"}
              onClick={() => router.push("/admin/hoc-phan")}
            />
            <StatCard
              icon="cloud_done"
              subtitle={
                <span>
                  {overview?.storage_file_count ?? 0} file đã upload
                </span>
              }
              title="Dung lượng file"
              tone="tertiary"
              value={overview?.storage_used_label ?? "0 B"}
            />
            <StatCard
              icon="report"
              subtitle={
                overview?.violations_current_semester
                  ? overview.most_common_violation_type
                    ? `Phổ biến: ${overview.most_common_violation_type}`
                    : "Có sự kiện cần xem xét"
                  : "Chưa có vi phạm"
              }
              title="Vi phạm thi cử (HK này)"
              tone="error"
              value={overview?.violations_current_semester ?? 0}
              onClick={() => router.push("/admin/bao-cao")}
            />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-md mb-xxl">
            {[
              { label: "Khoa", value: quickStats?.faculties_count, href: "/admin/khoa" },
              { label: "Học phần", value: quickStats?.subjects_count, href: "/admin/hoc-phan" },
              { label: "Chương trình đào tạo (CTĐT)", value: quickStats?.curricula_count, href: "/admin/ctdt" },
              {
                label: "Khóa học GV",
                value: quickStats?.teaching_courses_count,
                href: "/admin/hoc-phan",
              },
            ].map((item) => (
              <button
                className="bg-surface-container-low px-md py-sm rounded-lg border border-outline-variant/50 hover:bg-surface-container-high transition-colors text-left"
                key={item.label}
                onClick={() => router.push(item.href)}
                type="button"
              >
                <p className="text-label-md text-on-surface-variant">{item.label}</p>
                <p className="text-headline-sm font-bold text-primary">{item.value ?? "—"}</p>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-lg">
            <div className="xl:col-span-2 bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant overflow-hidden">
              <div className="p-lg border-b border-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-md">
                <h3 className="font-headline-sm text-headline-sm text-primary">
                  Lớp học phần gần đây
                </h3>
                <Select
                  variant="filterWide"
                  className="bg-surface-container-low py-xs"
                  onChange={(event) => setSemesterFilter(event.target.value)}
                  value={semesterFilter}
                >
                  {semesters.map((semester) => (
                    <option key={semester.id} value={semester.code}>
                      {semester.name} ({semester.code})
                    </option>
                  ))}
                </Select>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left zebra-table">
                  <thead className="bg-surface-container text-on-surface font-label-md">
                    <tr>
                      <th className="px-lg py-md">STT</th>
                      <th className="px-lg py-md">Mã lớp học phần</th>
                      <th className="px-lg py-md">Học phần</th>
                      <th className="px-lg py-md">Giảng viên</th>
                      <th className="px-lg py-md">Sĩ số</th>
                      <th className="px-lg py-md">Trạng thái</th>
                      <th className="px-lg py-md text-right">Hành động</th>
                    </tr>
                  </thead>
                  <tbody className="text-body-md">
                    {sections.length === 0 ? (
                      <tr>
                        <td className="px-lg py-xl text-center text-on-surface-variant" colSpan={7}>
                          Chưa có lớp học phần trong học kỳ này.
                        </td>
                      </tr>
                    ) : (
                      sections.map((section: DashboardCourseSection, index) => (
                        <tr
                          className="hover:bg-surface-container-high transition-colors"
                          key={section.id}
                        >
                          <td className="px-lg py-md">
                            {String(index + 1).padStart(2, "0")}
                          </td>
                          <td className="px-lg py-md font-bold text-primary">{section.code}</td>
                          <td className="px-lg py-md">
                            <div>{section.subject_name}</div>
                            <div className="text-body-sm text-on-surface-variant">
                              {section.subject_code}
                            </div>
                          </td>
                          <td className="px-lg py-md">{section.lecturer_name}</td>
                          <td className="px-lg py-md">
                            {section.enrolled_count} / {section.capacity}
                          </td>
                          <td className="px-lg py-md">
                            <SectionStatusBadge label={section.status_label} />
                          </td>
                          <td className="px-lg py-md text-right">
                            <button
                              className="text-primary font-bold text-body-sm hover:underline"
                              onClick={() => router.push("/admin/hoc-phan")}
                              type="button"
                            >
                              Quản lý
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              <footer className="p-lg border-t border-outline-variant flex items-center justify-between bg-surface-container-lowest">
                <p className="text-body-sm text-on-surface-variant">
                  Hiển thị {sections.length} lớp gần nhất
                  {overview?.total_course_sections
                    ? ` / ${overview.total_course_sections} lớp trong học kỳ`
                    : ""}
                </p>
                <button
                  className="text-primary font-bold text-body-sm hover:underline"
                  onClick={() => router.push("/admin/hoc-phan")}
                  type="button"
                >
                  Xem tất cả
                </button>
              </footer>
            </div>

            <div className="bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant overflow-hidden h-fit">
              <div className="p-lg border-b border-outline-variant flex items-center justify-between">
                <h3 className="font-headline-sm text-headline-sm text-primary">
                  Import gần đây
                </h3>
                <button
                  className="text-primary text-body-sm font-bold hover:underline"
                  onClick={() => router.push("/admin/import-csv")}
                  type="button"
                >
                  Xem tất cả
                </button>
              </div>
              <ul className="divide-y divide-outline-variant/20">
                {imports.length === 0 ? (
                  <li className="px-lg py-xl text-center text-on-surface-variant text-body-sm">
                    Chưa có lịch sử import.
                  </li>
                ) : (
                  imports.map((job: DashboardImportJob) => (
                    <li className="px-lg py-md hover:bg-surface-container-low transition-colors" key={job.id}>
                      <p className="font-medium text-body-sm truncate">{job.file_name}</p>
                      <p className="text-body-sm text-on-surface-variant mt-xs">
                        {job.data_type_label} · {formatDateTime(job.created_at)}
                      </p>
                      <p
                        className={`text-body-sm mt-xs font-bold ${
                          job.status === "success"
                            ? "text-green-600"
                            : job.status === "failed"
                              ? "text-error"
                              : "text-on-surface-variant"
                        }`}
                      >
                        {importStatusLabel(job.status)}
                        {job.status === "success" && job.success_rows > 0
                          ? ` (${job.success_rows} bản ghi)`
                          : ""}
                      </p>
                    </li>
                  ))
                )}
              </ul>
            </div>
          </div>

          <div className="mt-lg grid grid-cols-1 md:grid-cols-3 gap-md">
            <div className="bg-surface-container-low rounded-lg px-md py-sm border border-outline-variant/50">
              <span className="text-label-md text-on-surface-variant">Sinh viên: </span>
              <span className="font-bold text-primary">{overview?.students_count ?? 0}</span>
            </div>
            <div className="bg-surface-container-low rounded-lg px-md py-sm border border-outline-variant/50">
              <span className="text-label-md text-on-surface-variant">Giảng viên: </span>
              <span className="font-bold text-secondary">{overview?.lecturers_count ?? 0}</span>
            </div>
            <div className="bg-surface-container-low rounded-lg px-md py-sm border border-outline-variant/50">
              <span className="text-label-md text-on-surface-variant">Tài khoản mới tháng này: </span>
              <span className="font-bold text-on-surface">
                {overview?.accounts_created_this_month ?? 0}
              </span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
