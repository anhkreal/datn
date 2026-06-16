"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ToastStack } from "@/components/ui/ToastStack";
import { useToast } from "@/hooks/useToast";
import { EMPTY_LIST } from "@/lib/uiCopy";
import {
  exportProctoringViolationsCsv,
  fetchProctoringReportStats,
  fetchProctoringViolationTypes,
  fetchProctoringViolations,
} from "@/lib/api/proctoringReports";
import type {
  ProctoringReportStats,
  ProctoringViolation,
  ViolationTypeOption,
} from "@/lib/api/proctoringReports.types";

function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const time = date.toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
  const day = date.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
  return `${time} - ${day}`;
}

export function AdminBaoCaoContent() {
  const router = useRouter();
  const [violations, setViolations] = useState<ProctoringViolation[]>([]);
  const [stats, setStats] = useState<ProctoringReportStats | null>(null);
  const [violationTypes, setViolationTypes] = useState<ViolationTypeOption[]>([]);

  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [pageSize] = useState(10);

  const [search, setSearch] = useState("");
  const [violationTypeFilter, setViolationTypeFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const { toasts, showSuccess, showError, dismiss } = useToast();

  useEffect(() => {
    void fetchProctoringViolationTypes()
      .then(setViolationTypes)
      .catch(() => setViolationTypes([]));
    void fetchProctoringReportStats()
      .then(setStats)
      .catch(() => setStats(null));
  }, []);

  const loadViolations = useCallback(
    async (pageOverride?: number) => {
      const targetPage = pageOverride ?? page;
      setIsLoading(true);
      try {
        const data = await fetchProctoringViolations({
          q: search,
          violation_type: violationTypeFilter,
          page: targetPage,
          page_size: pageSize,
        });
        setViolations(data.results);
        setCount(data.count);
        setTotalPages(data.total_pages);
        if (pageOverride !== undefined) setPage(pageOverride);
      } catch (err) {
        showError(err instanceof Error ? err.message : "Không thể tải danh sách vi phạm.");
      } finally {
        setIsLoading(false);
      }
    },
    [page, pageSize, search, showError, violationTypeFilter],
  );

  const refreshStats = useCallback(async () => {
    try {
      setStats(await fetchProctoringReportStats());
    } catch {
      // ignore stats refresh errors
    }
  }, []);

  useEffect(() => {
    void loadViolations();
  }, [loadViolations]);

  const handleSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setPage(1);
    void loadViolations(1);
    void refreshStats();
  };

  const handleExportCsv = async () => {
    setIsExporting(true);
    try {
      await exportProctoringViolationsCsv({
        q: search,
        violation_type: violationTypeFilter,
      });
      showSuccess(`Đã export ${count} sự kiện vi phạm theo bộ lọc hiện tại.`);
    } catch (err) {
      showError(err instanceof Error ? err.message : "Không thể export CSV.");
    } finally {
      setIsExporting(false);
    }
  };

  const start = count === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, count);

  const mostCommonLabel = stats?.most_common_violation_label
    ? `${stats.most_common_violation_label} - ${stats.most_common_violation_type ?? ""}`
    : "—";

  const topSectionLabel = stats?.top_course_section?.label ?? "—";

  return (
    <div className="page-inner">
      <ToastStack onDismiss={dismiss} toasts={toasts} />

      <div className="mb-xl">
        <h2 className="font-headline-lg text-headline-lg font-bold text-primary tracking-tight">
          Báo cáo vi phạm thi
        </h2>
        <p className="text-body-md text-on-surface-variant mt-base">
          Danh sách hành vi bất thường khi làm bài online
          {stats?.semester_code ? ` (học kỳ ${stats.semester_code})` : ""}.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-lg mb-xxl">
        <div className="bg-error-container p-lg rounded-xl shadow-sm border border-error/20 flex flex-col gap-sm">
          <span className="font-label-md text-on-error-container">
            Tổng số vụ vi phạm học kỳ này
          </span>
          <div className="font-display-lg text-display-lg text-error">
            {stats?.total_violations ?? "—"}
          </div>
        </div>
        <div className="bg-[#fff7e6] p-lg rounded-xl shadow-sm border border-orange-200 flex flex-col gap-sm">
          <span className="font-label-md text-orange-800">Loại vi phạm phổ biến nhất</span>
          <div className="text-headline-sm font-bold text-orange-900 leading-tight">
            {mostCommonLabel}
          </div>
        </div>
        <div className="bg-secondary-container/30 p-lg rounded-xl shadow-sm border border-secondary-container flex flex-col gap-sm">
          <span className="font-label-md text-on-secondary-container">
            Lớp học phần có nhiều cảnh báo nhất
          </span>
          <div className="text-headline-sm font-bold text-on-secondary-container leading-tight">
            {topSectionLabel}
          </div>
        </div>
      </div>

      <form
        className="flex flex-wrap items-center justify-between gap-md mb-lg"
        onSubmit={handleSearchSubmit}
      >
        <div className="relative flex-grow max-w-md">
          <span className="material-symbols-outlined absolute left-sm top-1/2 -translate-y-1/2 text-outline">
            search
          </span>
          <Input
            className="pl-xl"
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Tìm theo tên sinh viên, mã lớp học..."
            value={search}
          />
        </div>
        <div className="flex items-center gap-sm">
          <span className="font-label-md text-on-surface-variant">Loại hành vi:</span>
          <select
            className="bg-surface-container-low border border-outline-variant rounded-lg px-md py-sm text-body-sm focus:ring-primary focus:outline-none min-w-[180px]"
            onChange={(event) => {
              setViolationTypeFilter(event.target.value);
              setPage(1);
            }}
            value={violationTypeFilter}
          >
            <option value="all">Tất cả hành vi</option>
            {violationTypes.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label} ({option.value})
              </option>
            ))}
          </select>
          <Button
            className="px-md py-sm rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container-high"
            type="submit"
          >
            Tìm kiếm
          </Button>
          <Button
            className="flex items-center gap-xs px-md py-sm rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container-high"
            disabled={isExporting || count === 0}
            onClick={() => void handleExportCsv()}
            type="button"
          >
            <span className="material-symbols-outlined text-[18px]">download</span>
            {isExporting ? "Đang export..." : "Export CSV"}
          </Button>
        </div>
      </form>

      <div className="bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left zebra-table">
            <thead className="bg-surface-container text-on-surface font-label-md">
              <tr>
                <th className="px-lg py-md">STT</th>
                <th className="px-lg py-md">Sinh Viên Vi Phạm</th>
                <th className="px-lg py-md">Lớp học phần</th>
                <th className="px-lg py-md">Bài Kiểm Tra</th>
                <th className="px-lg py-md">Loại Hành Vi</th>
                <th className="px-lg py-md">Thời Gian Phát Hiện</th>
                <th className="px-lg py-md">Chi tiết hành vi</th>
                <th className="px-lg py-md text-right">Hành động</th>
              </tr>
            </thead>
            <tbody className="text-body-md">
              {isLoading ? (
                <tr>
                  <td className="px-lg py-xl text-center text-on-surface-variant" colSpan={8}>
                    Đang tải dữ liệu...
                  </td>
                </tr>
              ) : violations.length === 0 ? (
                <tr>
                  <td className="px-lg py-xl text-center text-on-surface-variant" colSpan={8}>
                    {EMPTY_LIST.event}
                  </td>
                </tr>
              ) : (
                violations.map((item, index) => (
                  <tr
                    className="hover:bg-surface-container-high transition-colors"
                    key={item.id}
                  >
                    <td className="px-lg py-md">
                      {String((page - 1) * pageSize + index + 1).padStart(2, "0")}
                    </td>
                    <td className="px-lg py-md">
                      <div className="font-bold">{item.student.full_name}</div>
                      <div className="text-body-sm text-on-surface-variant">
                        MSSV: {item.student.user_code}
                      </div>
                    </td>
                    <td className="px-lg py-md font-medium text-primary">
                      {item.course_section.code}
                    </td>
                    <td className="px-lg py-md">{item.quiz.title}</td>
                    <td className="px-lg py-md">
                      <span className="px-sm py-xs bg-error-container text-error rounded-full text-[12px] font-bold">
                        {item.violation_type}
                      </span>
                    </td>
                    <td className="px-lg py-md">{formatDateTime(item.detected_at)}</td>
                    <td className="px-lg py-md text-body-sm italic">{item.description}</td>
                    <td className="px-lg py-md text-right">
                      <button
                        className="bg-primary-container text-on-primary-container px-md py-xs rounded-lg font-bold text-body-sm hover:brightness-95 transition-all"
                        onClick={() =>
                          router.push(`/admin/phien-thi?session=${item.session_id}`)
                        }
                        type="button"
                      >
                        Xem chi tiết phiên thi
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <footer className="p-lg border-t border-outline-variant flex flex-col sm:flex-row items-center justify-between gap-md bg-surface-container-lowest">
          <p className="text-body-sm text-on-surface-variant">
            Hiển thị {start} - {end} trên tổng số {count} sự kiện cảnh báo
          </p>
          <div className="flex items-center gap-xs">
            <button
              className="px-md py-xs hover:bg-surface-container-high rounded border border-outline-variant font-medium text-body-sm disabled:opacity-40"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              type="button"
            >
              Trước
            </button>
            <span className="px-sm text-body-sm">
              Trang {page}/{Math.max(totalPages, 1)}
            </span>
            <button
              className="px-md py-xs hover:bg-surface-container-high rounded border border-outline-variant font-medium text-body-sm disabled:opacity-40"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              type="button"
            >
              Sau
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
