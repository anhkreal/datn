"use client";

import { useCallback, useEffect, useState } from "react";
import { ViolationDetailModal } from "@/components/pages/lecturer/ViolationDetailModal";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { Input } from "@/components/ui/Input";
import { ToastStack } from "@/components/ui/ToastStack";
import { useToast } from "@/hooks/useToast";
import { EMPTY_LIST } from "@/lib/uiCopy";
import { fetchLecturerCourseSections } from "@/lib/api/lecturerCourseSections";
import type { LecturerCourseSection } from "@/lib/api/lecturerCourseSections.types";
import {
  exportLecturerProctoringViolationsCsv,
  fetchLecturerProctoringStats,
  fetchLecturerProctoringViolation,
  fetchLecturerProctoringViolationTypes,
  fetchLecturerProctoringViolations,
  updateLecturerProctoringViolationReview,
} from "@/lib/api/lecturerProctoring";
import type {
  LecturerProctoringStats,
  LecturerProctoringViolation,
  ViolationSeverity,
} from "@/lib/api/lecturerProctoring.types";
import type { ViolationTypeOption } from "@/lib/api/proctoringReports.types";

function severityBadgeClass(severity: ViolationSeverity): string {
  switch (severity) {
    case "high":
      return "bg-error/10 text-error";
    case "medium":
      return "bg-secondary-container/20 text-on-secondary-container";
    default:
      return "bg-surface-tint/10 text-primary";
  }
}

function avatarClass(index: number): string {
  const classes = [
    "bg-secondary-container text-on-secondary-container",
    "bg-tertiary-container text-on-tertiary-container",
    "bg-primary-fixed text-on-primary-fixed",
  ];
  return classes[index % classes.length];
}

function formatTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
}

const TYPE_COLORS = ["#1a3a6b", "#dc2626", "#0891b2", "#f59e0b", "#10b981", "#1e4976"];

export function LecturerNhatKyContent() {
  const { toasts, showSuccess, showError, dismiss } = useToast();

  const [stats, setStats] = useState<LecturerProctoringStats | null>(null);
  const [violations, setViolations] = useState<LecturerProctoringViolation[]>([]);
  const [violationTypes, setViolationTypes] = useState<ViolationTypeOption[]>([]);
  const [sections, setSections] = useState<LecturerCourseSection[]>([]);

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [severityFilter, setSeverityFilter] = useState<ViolationSeverity | "all">("all");
  const [sectionFilter, setSectionFilter] = useState<number | "all">("all");

  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [pageSize] = useState(10);

  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  const [detailOpen, setDetailOpen] = useState(false);
  const [detailViolation, setDetailViolation] = useState<LecturerProctoringViolation | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [isSavingReview, setIsSavingReview] = useState(false);

  useEffect(() => {
    void Promise.all([
      fetchLecturerProctoringViolationTypes(),
      fetchLecturerCourseSections({ page_size: 100 }),
    ])
      .then(([types, sectionData]) => {
        setViolationTypes(types);
        setSections(sectionData.results);
      })
      .catch(() => {
        setViolationTypes([]);
        setSections([]);
      });
  }, []);

  const loadStats = useCallback(async () => {
    try {
      setStats(await fetchLecturerProctoringStats());
    } catch {
      setStats(null);
    }
  }, []);

  const loadViolations = useCallback(
    async (pageOverride?: number) => {
      const targetPage = pageOverride ?? page;
      setIsLoading(true);
      try {
        const data = await fetchLecturerProctoringViolations({
          q: search,
          violation_type: typeFilter,
          severity: severityFilter,
          section_id: sectionFilter === "all" ? undefined : sectionFilter,
          page: targetPage,
          page_size: pageSize,
        });
        setViolations(data.results);
        setCount(data.count);
        setTotalPages(data.total_pages);
        setPage(data.page);
      } catch (err) {
        showError(err instanceof Error ? err.message : "Không thể tải nhật ký vi phạm.");
      } finally {
        setIsLoading(false);
      }
    },
    [page, pageSize, search, sectionFilter, severityFilter, showError, typeFilter],
  );

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  useEffect(() => {
    void loadViolations(1);
  }, [typeFilter, severityFilter, sectionFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSearch = () => {
    setPage(1);
    void loadViolations(1);
    void loadStats();
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      await exportLecturerProctoringViolationsCsv({
        q: search,
        violation_type: typeFilter,
        severity: severityFilter,
        section_id: sectionFilter === "all" ? undefined : sectionFilter,
      });
      showSuccess("Đã xuất file CSV nhật ký vi phạm.");
    } catch (err) {
      showError(err instanceof Error ? err.message : "Không thể xuất CSV.");
    } finally {
      setIsExporting(false);
    }
  };

  const openDetail = async (violationId: number) => {
    setDetailOpen(true);
    setDetailViolation(null);
    setIsLoadingDetail(true);
    try {
      setDetailViolation(await fetchLecturerProctoringViolation(violationId));
    } catch (err) {
      showError(err instanceof Error ? err.message : "Không thể tải chi tiết vi phạm.");
      setDetailOpen(false);
    } finally {
      setIsLoadingDetail(false);
    }
  };

  const handleToggleReviewed = async (isReviewed: boolean) => {
    if (!detailViolation) return;
    setIsSavingReview(true);
    try {
      const updated = await updateLecturerProctoringViolationReview(detailViolation.id, isReviewed);
      setDetailViolation(updated);
      showSuccess(isReviewed ? "Đã đánh dấu đã xử lý." : "Đã đánh dấu chưa xử lý.");
      await Promise.all([loadViolations(page), loadStats()]);
    } catch (err) {
      showError(err instanceof Error ? err.message : "Không thể cập nhật trạng thái.");
    } finally {
      setIsSavingReview(false);
    }
  };

  const maxTrend = Math.max(...(stats?.trend.map((item) => item.count) ?? [1]), 1);
  const breakdownTotal = stats?.type_breakdown.reduce((sum, item) => sum + item.count, 0) ?? 0;
  let dashOffset = 0;

  return (
    <div className="page-content">
      <ToastStack toasts={toasts} onDismiss={dismiss} />

      <div className="mb-xxl flex flex-col justify-between gap-md md:flex-row md:items-end">
        <div>
          <h1 className="mb-xs font-headline-lg text-headline-lg text-primary">Nhật ký vi phạm</h1>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Hành vi bất thường khi học và thi online.
          </p>
        </div>
        <Button
          type="button"
          className="flex items-center gap-sm rounded-lg bg-primary px-lg py-sm font-label-md text-label-md text-on-primary transition-all hover:opacity-90 disabled:opacity-50"
          disabled={isExporting}
          onClick={() => void handleExport()}
        >
          <span className="material-symbols-outlined">download</span>
          Xuất danh sách CSV
        </Button>
      </div>

      {stats && (
        <>
          <div className="mb-xxl grid grid-cols-1 gap-lg md:grid-cols-3">
            <StatCard icon="warning" label="Tổng số vi phạm" value={String(stats.total_violations)} tone="primary" />
            <StatCard
              icon="new_releases"
              label="Vi phạm mới (24h)"
              value={String(stats.recent_violations_24h)}
              tone="error"
              extra={
                stats.recent_change_percent !== 0 ? (
                  <span className="rounded bg-error/10 px-2 py-0.5 text-xs font-bold text-error">
                    {stats.recent_change_percent > 0 ? "+" : ""}
                    {stats.recent_change_percent}%
                  </span>
                ) : null
              }
            />
            <StatCard icon="task_alt" label="Đã xử lý" value={String(stats.reviewed_count)} tone="secondary" />
          </div>

          <div className="mb-xxl grid grid-cols-1 gap-lg lg:grid-cols-3">
            <div className="rounded-xl border border-surface-variant bg-surface-container-lowest p-lg shadow-sm lg:col-span-2">
              <div className="mb-lg flex items-center justify-between">
                <h3 className="font-headline-sm text-headline-sm text-primary">Xu hướng vi phạm</h3>
                <span className="rounded bg-surface-container px-sm py-xs text-label-md text-on-surface-variant">
                  7 ngày qua
                </span>
              </div>
              <div className="flex h-[240px] w-full items-end gap-md border-b border-l border-outline-variant px-md pb-xs">
                {stats.trend.map((point, index) => (
                  <div key={point.label} className="group relative flex-1">
                    <div
                      className={`rounded-t-sm transition-all ${index === stats.trend.length - 1 ? "bg-primary shadow-[0_0_15px_rgba(0,6,102,0.3)]" : "bg-primary/30"}`}
                      style={{ height: `${Math.max((point.count / maxTrend) * 100, point.count > 0 ? 8 : 4)}%` }}
                    />
                    {point.count > 0 && (
                      <div className="absolute -top-8 left-1/2 -translate-x-1/2 rounded bg-on-surface px-2 py-1 text-[10px] text-surface opacity-0 transition-opacity group-hover:opacity-100">
                        {point.count}
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <div className="mt-sm flex justify-between px-md text-[11px] font-medium text-outline">
                {stats.trend.map((point) => (
                  <span key={point.label} className={point.label === "Hôm nay" ? "font-bold text-primary" : ""}>
                    {point.label}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-surface-variant bg-surface-container-lowest p-lg shadow-sm">
              <h3 className="mb-lg font-headline-sm text-headline-sm text-primary">Phân loại hành vi</h3>
              <div className="relative mx-auto mb-lg h-40 w-40">
                <svg className="h-full w-full -rotate-90 transform" viewBox="0 0 36 36">
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="#e1e3e4"
                    strokeWidth="4"
                  />
                  {stats.type_breakdown.map((item, index) => {
                    const dash = breakdownTotal ? (item.count / breakdownTotal) * 100 : 0;
                    const path = (
                      <path
                        key={item.violation_type}
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                        stroke={TYPE_COLORS[index % TYPE_COLORS.length]}
                        strokeDasharray={`${dash}, 100`}
                        strokeDashoffset={-dashOffset}
                        strokeWidth="4"
                      />
                    );
                    dashOffset += dash;
                    return path;
                  })}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-headline-md font-bold text-primary">{stats.total_violations}</span>
                  <span className="text-[10px] text-outline">Vụ việc</span>
                </div>
              </div>
              <ul className="space-y-sm">
                {stats.type_breakdown.slice(0, 5).map((item, index) => (
                  <li key={item.violation_type} className="flex items-center justify-between text-body-sm">
                    <div className="flex items-center gap-xs">
                      <div
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: TYPE_COLORS[index % TYPE_COLORS.length] }}
                      />
                      <span>
                        {item.label} ({item.percentage}%)
                      </span>
                    </div>
                    <span className="font-bold">{item.count}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </>
      )}

      <div className="mb-xxl overflow-hidden rounded-xl border border-surface-variant bg-surface-container-lowest shadow-sm">
        <div className="flex flex-col items-center justify-between gap-lg border-b border-surface-variant p-lg md:flex-row">
          <div className="relative w-full md:w-96">
            <span className="material-symbols-outlined absolute left-md top-1/2 -translate-y-1/2 text-outline">
              search
            </span>
            <Input
              className="border-none bg-surface-container-low pl-xl"
              placeholder="Tìm theo tên hoặc MSSV..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") handleSearch();
              }}
            />
          </div>
          <div className="flex w-full flex-wrap items-center gap-md md:w-auto">
            <Select
              variant="toolbar"
              className="w-full md:w-auto md:min-w-[12rem]"
              value={typeFilter}
              onChange={(event) => {
                setTypeFilter(event.target.value);
                setPage(1);
              }}
            >
              <option value="all">Tất cả loại vi phạm</option>
              {violationTypes.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
            <Select
              variant="toolbar"
              className="w-full md:w-auto md:min-w-[10rem]"
              value={severityFilter}
              onChange={(event) => {
                setSeverityFilter(event.target.value as ViolationSeverity | "all");
                setPage(1);
              }}
            >
              <option value="all">Mọi mức độ</option>
              <option value="high">Cao</option>
              <option value="medium">Trung bình</option>
              <option value="low">Thấp</option>
            </Select>
            <Select
              variant="toolbar"
              className="w-full md:w-auto md:min-w-[16rem]"
              value={sectionFilter}
              onChange={(event) => {
                const value = event.target.value;
                setSectionFilter(value === "all" ? "all" : Number(value));
                setPage(1);
              }}
            >
              <option value="all">Tất cả lớp học phần</option>
              {sections.map((section) => (
                <option key={section.id} value={section.id}>
                  {section.code} — {section.subject_name}
                </option>
              ))}
            </Select>
            <Button
              type="button"
              className="rounded-lg border border-outline-variant px-md py-sm font-label-md text-label-md"
              onClick={handleSearch}
            >
              Tìm
            </Button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead className="bg-surface-container-low/50">
              <tr>
                <th className="px-lg py-md font-label-md uppercase tracking-wider text-outline">STT</th>
                <th className="px-lg py-md font-label-md uppercase tracking-wider text-outline">Sinh viên</th>
                <th className="px-lg py-md font-label-md uppercase tracking-wider text-outline">Lớp học phần</th>
                <th className="px-lg py-md font-label-md uppercase tracking-wider text-outline">Loại vi phạm</th>
                <th className="px-lg py-md font-label-md uppercase tracking-wider text-outline">Thời gian</th>
                <th className="px-lg py-md font-label-md uppercase tracking-wider text-outline">Mức độ</th>
                <th className="px-lg py-md text-right font-label-md uppercase tracking-wider text-outline">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-variant">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-lg py-xl text-center text-on-surface-variant">
                    Đang tải dữ liệu...
                  </td>
                </tr>
              ) : violations.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-lg py-xl text-center text-on-surface-variant">
                    {EMPTY_LIST.violation}
                  </td>
                </tr>
              ) : (
                violations.map((violation, index) => (
                  <tr key={violation.id} className="transition-colors hover:bg-surface-container-low">
                    <td className="px-lg py-md font-body-md text-outline">
                      {String((page - 1) * pageSize + index + 1).padStart(2, "0")}
                    </td>
                    <td className="px-lg py-md">
                      <div className="flex items-center gap-sm">
                        <div
                          className={`flex h-10 w-10 items-center justify-center rounded-full font-bold ${avatarClass(index)}`}
                        >
                          {violation.student_initials}
                        </div>
                        <div>
                          <p className="font-body-md font-bold text-on-surface">{violation.student.full_name}</p>
                          <p className="text-xs text-outline">MSSV: {violation.student.user_code}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-lg py-md font-body-md">{violation.course_section.display_title}</td>
                    <td className="px-lg py-md font-body-md">{violation.violation_type_label}</td>
                    <td className="px-lg py-md font-body-md">{formatTime(violation.detected_at)}</td>
                    <td className="px-lg py-md">
                      <span
                        className={`inline-flex items-center rounded px-sm py-xs text-[10px] font-bold uppercase ${severityBadgeClass(violation.severity)}`}
                      >
                        {violation.severity_label}
                      </span>
                    </td>
                    <td className="px-lg py-md text-right">
                      <button
                        type="button"
                        className="font-label-md font-bold text-primary hover:underline"
                        onClick={() => void openDetail(violation.id)}
                      >
                        Chi tiết
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {count > 0 && (
          <div className="flex flex-col items-center justify-between gap-md bg-surface-container-low/30 p-lg sm:flex-row">
            <p className="text-body-sm text-outline">
              Hiển thị {(page - 1) * pageSize + 1} - {Math.min(page * pageSize, count)} trong số {count} kết quả
            </p>
            <div className="flex items-center gap-xs">
              <button
                type="button"
                className="rounded-md p-xs hover:bg-surface-container disabled:opacity-30"
                disabled={page <= 1}
                onClick={() => void loadViolations(page - 1)}
              >
                <span className="material-symbols-outlined">chevron_left</span>
              </button>
              <span className="px-sm font-label-md">
                {page} / {Math.max(totalPages, 1)}
              </span>
              <button
                type="button"
                className="rounded-md p-xs hover:bg-surface-container disabled:opacity-30"
                disabled={page >= totalPages}
                onClick={() => void loadViolations(page + 1)}
              >
                <span className="material-symbols-outlined">chevron_right</span>
              </button>
            </div>
          </div>
        )}
      </div>

      <ViolationDetailModal
        open={detailOpen}
        violation={detailViolation}
        isLoading={isLoadingDetail}
        isSaving={isSavingReview}
        onClose={() => {
          setDetailOpen(false);
          setDetailViolation(null);
        }}
        onToggleReviewed={(isReviewed) => void handleToggleReviewed(isReviewed)}
      />
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  tone,
  extra,
}: {
  icon: string;
  label: string;
  value: string;
  tone: "primary" | "error" | "secondary";
  extra?: React.ReactNode;
}) {
  const iconClass =
    tone === "error"
      ? "bg-error-container/20 text-error"
      : tone === "secondary"
        ? "bg-secondary-container/20 text-on-secondary-container"
        : "bg-primary-container/10 text-primary";
  const valueClass =
    tone === "error" ? "text-error" : tone === "secondary" ? "text-on-secondary-container" : "text-primary";

  return (
    <div className="flex items-center gap-lg rounded-xl border border-surface-variant bg-surface-container-lowest p-lg shadow-sm">
      <div className={`flex h-16 w-16 items-center justify-center rounded-full ${iconClass}`}>
        <span className="material-symbols-outlined text-[32px]">{icon}</span>
      </div>
      <div>
        <p className="font-label-md text-outline">{label}</p>
        <div className="flex items-center gap-sm">
          <p className={`font-display-lg text-display-lg ${valueClass}`}>{value}</p>
          {extra}
        </div>
      </div>
    </div>
  );
}
