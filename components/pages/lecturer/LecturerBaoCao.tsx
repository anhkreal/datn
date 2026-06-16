"use client";

import { useCallback, useEffect, useState } from "react";
import { ReportDetailModal } from "@/components/pages/lecturer/ReportDetailModal";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { Input } from "@/components/ui/Input";
import { ToastStack } from "@/components/ui/ToastStack";
import { useToast } from "@/hooks/useToast";
import { EMPTY_LIST } from "@/lib/uiCopy";
import {
  deleteLecturerStudentReport,
  exportLecturerStudentReportsCsv,
  fetchLecturerStudentReport,
  fetchLecturerStudentReports,
  updateLecturerStudentReportStatus,
} from "@/lib/api/lecturerStudentReports";
import type {
  StudentReportDetail,
  StudentReportRow,
  StudentReportStatus,
  StudentReportSummary,
  StudentReportType,
} from "@/lib/api/lecturerStudentReports.types";

function typeBadgeClass(type: StudentReportType): string {
  switch (type) {
    case "lecture_error":
      return "bg-error-container text-on-error-container";
    case "quiz_error":
      return "bg-secondary-fixed text-on-secondary-fixed";
    default:
      return "bg-tertiary-fixed text-on-tertiary-fixed-variant";
  }
}

function avatarClass(index: number): string {
  const classes = [
    "bg-secondary-fixed text-on-secondary-fixed",
    "bg-tertiary-fixed text-on-tertiary-fixed",
    "bg-primary-fixed text-on-primary-fixed",
  ];
  return classes[index % classes.length];
}

function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function LecturerBaoCaoContent() {
  const { toasts, showSuccess, showError, dismiss } = useToast();

  const [summary, setSummary] = useState<StudentReportSummary | null>(null);
  const [reports, setReports] = useState<StudentReportRow[]>([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [pageSize] = useState(20);

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<StudentReportType | "all">("all");
  const [statusFilter, setStatusFilter] = useState<StudentReportStatus | "all">("all");

  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const [detailOpen, setDetailOpen] = useState(false);
  const [detailReport, setDetailReport] = useState<StudentReportDetail | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);

  const loadReports = useCallback(
    async (pageOverride?: number) => {
      const targetPage = pageOverride ?? page;
      setIsLoading(true);
      try {
        const data = await fetchLecturerStudentReports({
          q: search,
          type: typeFilter,
          status: statusFilter,
          page: targetPage,
          page_size: pageSize,
        });
        setSummary(data.summary);
        setReports(data.results);
        setCount(data.count);
        setTotalPages(data.total_pages);
        setPage(data.page);
      } catch (err) {
        showError(err instanceof Error ? err.message : "Không thể tải danh sách báo cáo.");
      } finally {
        setIsLoading(false);
      }
    },
    [page, pageSize, search, showError, statusFilter, typeFilter],
  );

  useEffect(() => {
    void loadReports(1);
  }, [typeFilter, statusFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSearch = () => {
    setPage(1);
    void loadReports(1);
  };

  const handleRefresh = () => {
    void loadReports(page);
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      await exportLecturerStudentReportsCsv({
        q: search,
        type: typeFilter,
        status: statusFilter,
      });
      showSuccess("Đã xuất file CSV báo cáo.");
    } catch (err) {
      showError(err instanceof Error ? err.message : "Không thể xuất CSV.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleStatusChange = async (reportId: number, status: StudentReportStatus) => {
    setUpdatingId(reportId);
    try {
      await updateLecturerStudentReportStatus(reportId, status);
      showSuccess("Đã cập nhật trạng thái báo cáo.");
      await loadReports(page);
    } catch (err) {
      showError(err instanceof Error ? err.message : "Không thể cập nhật trạng thái.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (reportId: number) => {
    if (!window.confirm("Bạn có chắc muốn xóa báo cáo này?")) return;
    setDeletingId(reportId);
    try {
      await deleteLecturerStudentReport(reportId);
      showSuccess("Đã xóa báo cáo.");
      await loadReports(page);
    } catch (err) {
      showError(err instanceof Error ? err.message : "Không thể xóa báo cáo.");
    } finally {
      setDeletingId(null);
    }
  };

  const openDetail = async (reportId: number) => {
    setDetailOpen(true);
    setDetailReport(null);
    setIsLoadingDetail(true);
    try {
      const data = await fetchLecturerStudentReport(reportId);
      setDetailReport(data);
    } catch (err) {
      showError(err instanceof Error ? err.message : "Không thể tải chi tiết báo cáo.");
      setDetailOpen(false);
    } finally {
      setIsLoadingDetail(false);
    }
  };

  return (
    <div className="page-content flex flex-col gap-xl">
      <ToastStack toasts={toasts} onDismiss={dismiss} />

      <section className="flex flex-col justify-between gap-md md:flex-row md:items-end">
        <div>
          <nav className="mb-xs flex items-center gap-xs font-label-md text-label-md text-on-surface-variant">
            <span>Giảng viên</span>
            <span className="material-symbols-outlined text-[16px]">chevron_right</span>
            <span className="font-semibold text-primary">Báo cáo sinh viên</span>
          </nav>
          <h1 className="font-headline-lg text-headline-lg text-on-background">
            Báo cáo từ sinh viên
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Xử lý báo cáo lỗi học liệu và câu hỏi quiz.
          </p>
        </div>
        <div className="flex gap-md">
          <Button
            type="button"
            className="flex items-center gap-sm rounded bg-surface-container-high px-lg py-sm font-label-md text-label-md text-on-surface transition-all hover:bg-surface-container-highest disabled:opacity-50"
            disabled={isExporting}
            onClick={() => void handleExport()}
          >
            <span className="material-symbols-outlined">download</span>
            Xuất báo cáo
          </Button>
          <Button
            type="button"
            className="flex items-center gap-sm rounded bg-primary px-lg py-sm font-label-md text-label-md text-on-primary shadow-sm transition-all hover:bg-primary-container"
            onClick={handleRefresh}
          >
            <span className="material-symbols-outlined">refresh</span>
            Làm mới
          </Button>
        </div>
      </section>

      {summary && (
        <section className="grid grid-cols-1 gap-lg md:grid-cols-3">
          <StatCard
            icon="assignment"
            label="Tổng số báo cáo"
            value={String(summary.total_count)}
            iconClass="bg-primary-fixed text-primary"
            borderClass=""
          />
          <StatCard
            icon="pending_actions"
            label="Chưa xử lý"
            value={String(summary.pending_count)}
            iconClass="bg-error-container text-error"
            borderClass="border-l-4 border-l-error"
            valueClass="text-error"
          />
          <StatCard
            icon="task_alt"
            label="Đã xử lý"
            value={String(summary.resolved_count)}
            iconClass="bg-tertiary-fixed text-on-tertiary-fixed-variant"
            borderClass="border-l-4 border-l-on-tertiary-container"
            valueClass="text-on-tertiary-container"
          />
        </section>
      )}

      <section className="overflow-hidden rounded-xl border border-outline-variant/50 bg-surface-container-lowest shadow-[0_4px_12px_rgba(0,0,0,0.04)]">
        <div className="flex flex-col items-center justify-between gap-md border-b border-outline-variant/50 p-lg md:flex-row">
          <div className="relative w-full md:w-96">
            <span className="material-symbols-outlined absolute left-md top-1/2 -translate-y-1/2 text-on-surface-variant">
              search
            </span>
            <Input
              className="border-none bg-surface-container-low pl-[48px]"
              placeholder="Tìm kiếm tên, MSSV hoặc nội dung..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") handleSearch();
              }}
            />
          </div>
          <div className="flex w-full gap-md md:w-auto">
            <Select
              variant="toolbar"
              className="flex-1 md:flex-none md:min-w-[12rem]"
              value={typeFilter}
              onChange={(event) => {
                setTypeFilter(event.target.value as StudentReportType | "all");
                setPage(1);
              }}
            >
              <option value="all">Tất cả loại báo cáo</option>
              <option value="lecture_error">Lỗi bài giảng</option>
              <option value="quiz_error">Lỗi Quiz</option>
              <option value="feedback">Góp ý</option>
            </Select>
            <Select
              variant="toolbar"
              className="flex-1 md:flex-none md:min-w-[11rem]"
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value as StudentReportStatus | "all");
                setPage(1);
              }}
            >
              <option value="all">Mọi trạng thái</option>
              <option value="pending">Chưa xử lý</option>
              <option value="resolved">Đã xử lý</option>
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
            <thead>
              <tr className="bg-surface-container-low/50">
                <th className="w-16 border-b border-outline-variant px-lg py-md text-center font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">
                  STT
                </th>
                <th className="border-b border-outline-variant px-lg py-md font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">
                  Sinh viên gửi
                </th>
                <th className="border-b border-outline-variant px-lg py-md font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">
                  Loại báo cáo
                </th>
                <th className="max-w-xs border-b border-outline-variant px-lg py-md font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">
                  Nội dung chi tiết
                </th>
                <th className="border-b border-outline-variant px-lg py-md font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">
                  Thời gian
                </th>
                <th className="border-b border-outline-variant px-lg py-md text-center font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">
                  Trạng thái
                </th>
                <th className="border-b border-outline-variant px-lg py-md text-right font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">
                  Hành động
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/30">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-lg py-xl text-center text-on-surface-variant">
                    Đang tải dữ liệu...
                  </td>
                </tr>
              ) : reports.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-lg py-xl text-center text-on-surface-variant">
                    {EMPTY_LIST.report}
                  </td>
                </tr>
              ) : (
                reports.map((report, index) => (
                  <tr key={report.id} className="transition-colors hover:bg-surface-container-low/30">
                    <td className="px-lg py-lg text-center font-body-md text-body-md">
                      {String((page - 1) * pageSize + index + 1).padStart(2, "0")}
                    </td>
                    <td className="px-lg py-lg">
                      <div className="flex items-center gap-md">
                        <div
                          className={`flex h-10 w-10 items-center justify-center rounded-full font-bold ${avatarClass(index)}`}
                        >
                          {report.student_initials}
                        </div>
                        <div>
                          <p className="font-label-md text-label-md font-semibold text-on-surface">
                            {report.student_name}
                          </p>
                          <p className="font-body-sm text-body-sm text-on-surface-variant">
                            {report.student_code}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-lg py-lg">
                      <span
                        className={`rounded-full px-md py-xs text-[12px] font-bold uppercase ${typeBadgeClass(report.type)}`}
                      >
                        {report.type_label}
                      </span>
                    </td>
                    <td className="max-w-xs truncate px-lg py-lg font-body-sm text-body-sm text-on-surface-variant">
                      {report.content_preview}
                    </td>
                    <td className="px-lg py-lg font-body-sm text-body-sm">{formatDateTime(report.submitted_at)}</td>
                    <td className="px-lg py-lg text-center">
                      <Select
                        variant="table"
                        className={`font-bold ${report.status === "resolved" ? "font-semibold text-on-tertiary-container" : ""}`}
                        disabled={updatingId === report.id}
                        value={report.status}
                        onChange={(event) =>
                          void handleStatusChange(report.id, event.target.value as StudentReportStatus)
                        }
                      >
                        <option value="pending">Chưa sửa</option>
                        <option value="resolved">Đã sửa</option>
                      </Select>
                    </td>
                    <td className="px-lg py-lg text-right">
                      <div className="flex justify-end gap-sm">
                        <button
                          type="button"
                          className="rounded p-xs text-primary transition-colors hover:bg-surface-container-high"
                          title="Xem chi tiết"
                          onClick={() => void openDetail(report.id)}
                        >
                          <span className="material-symbols-outlined">visibility</span>
                        </button>
                        <button
                          type="button"
                          className="rounded p-xs text-error transition-colors hover:bg-error-container disabled:opacity-50"
                          title="Xóa báo cáo"
                          disabled={deletingId === report.id}
                          onClick={() => void handleDelete(report.id)}
                        >
                          <span className="material-symbols-outlined">delete_outline</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {count > 0 && (
          <div className="flex flex-col items-center justify-between gap-md border-t border-outline-variant/50 bg-surface-container-low/30 p-lg sm:flex-row">
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Hiển thị {(page - 1) * pageSize + 1} - {Math.min(page * pageSize, count)} trên tổng số {count} báo cáo
            </p>
            <div className="flex items-center gap-xs">
              <button
                type="button"
                className="flex h-10 w-10 items-center justify-center rounded-lg transition-colors hover:bg-surface-container disabled:opacity-30"
                disabled={page <= 1}
                onClick={() => void loadReports(page - 1)}
              >
                <span className="material-symbols-outlined">chevron_left</span>
              </button>
              <span className="px-sm font-label-md text-label-md">
                {page} / {Math.max(totalPages, 1)}
              </span>
              <button
                type="button"
                className="flex h-10 w-10 items-center justify-center rounded-lg transition-colors hover:bg-surface-container disabled:opacity-30"
                disabled={page >= totalPages}
                onClick={() => void loadReports(page + 1)}
              >
                <span className="material-symbols-outlined">chevron_right</span>
              </button>
            </div>
          </div>
        )}
      </section>

      <ReportDetailModal
        open={detailOpen}
        report={detailReport}
        isLoading={isLoadingDetail}
        onClose={() => {
          setDetailOpen(false);
          setDetailReport(null);
        }}
      />
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  iconClass,
  borderClass,
  valueClass = "text-on-background",
}: {
  icon: string;
  label: string;
  value: string;
  iconClass: string;
  borderClass: string;
  valueClass?: string;
}) {
  return (
    <div
      className={`flex items-center gap-lg rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-lg shadow-[0_4px_12px_rgba(0,0,0,0.04)] ${borderClass}`}
    >
      <div className={`flex h-14 w-14 items-center justify-center rounded-full ${iconClass}`}>
        <span className="material-symbols-outlined text-[32px]">{icon}</span>
      </div>
      <div>
        <p className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">{label}</p>
        <p className={`font-display-lg text-display-lg font-bold ${valueClass}`}>{value}</p>
      </div>
    </div>
  );
}
