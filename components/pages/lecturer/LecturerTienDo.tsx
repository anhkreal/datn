"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { ToastStack } from "@/components/ui/ToastStack";
import { useToast } from "@/hooks/useToast";
import { EMPTY_LIST } from "@/lib/uiCopy";
import { fetchLecturerCourseSections } from "@/lib/api/lecturerCourseSections";
import type { LecturerCourseSection } from "@/lib/api/lecturerCourseSections.types";
import {
  exportSectionProgressCsv,
  fetchSectionProgress,
} from "@/lib/api/lecturerProgress";
import {
  exportSectionAtRiskCsv,
  fetchSectionAtRisk,
  type AtRiskStudentRow,
  type SectionAtRiskResponse,
} from "@/lib/api/lecturerAtRisk";
import { sendSectionReminder } from "@/lib/api/lecturerNotifications";
import { SectionReminderModal } from "@/components/pages/lecturer/SectionReminderModal";
import type {
  ProgressSort,
  ProgressSectionHeader,
  ProgressSummary,
  ScoreDistributionBucket,
  StudentProgressRow,
} from "@/lib/api/lecturerProgress.types";

function progressBarClass(percent: number, atRisk: boolean): string {
  if (atRisk) return "bg-error";
  if (percent >= 100) return "bg-primary";
  return "bg-on-tertiary-container";
}

function progressTextClass(percent: number, atRisk: boolean): string {
  if (atRisk) return "text-error";
  if (percent >= 100) return "text-primary";
  return "text-on-tertiary-container";
}

function avatarClass(index: number): string {
  const classes = [
    "bg-primary-container text-on-primary-container",
    "bg-secondary-container text-on-secondary-container",
    "bg-error-container text-on-error-container",
    "bg-tertiary-container text-on-tertiary-container",
  ];
  return classes[index % classes.length];
}

function distributionBarClass(bucket: string): string {
  switch (bucket) {
    case "f":
      return "bg-error/40";
    case "d_c":
      return "bg-secondary-container";
    case "b":
      return "bg-on-tertiary-container";
    case "a":
      return "bg-primary-container";
    default:
      return "bg-primary";
  }
}

export function LecturerTienDoContent() {
  const searchParams = useSearchParams();
  const initialSectionId = Number(searchParams.get("section_id"));
  const { toasts, showSuccess, showError, dismiss } = useToast();

  const [sections, setSections] = useState<LecturerCourseSection[]>([]);
  const [selectedSectionId, setSelectedSectionId] = useState<number | null>(null);
  const [sectionHeader, setSectionHeader] = useState<ProgressSectionHeader | null>(null);
  const [summary, setSummary] = useState<ProgressSummary | null>(null);
  const [distribution, setDistribution] = useState<ScoreDistributionBucket[]>([]);
  const [students, setStudents] = useState<StudentProgressRow[]>([]);

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<ProgressSort>("progress_desc");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [count, setCount] = useState(0);
  const [pageSize] = useState(20);

  const [isLoadingSections, setIsLoadingSections] = useState(true);
  const [isLoadingProgress, setIsLoadingProgress] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [atRiskData, setAtRiskData] = useState<SectionAtRiskResponse | null>(null);
  const [isLoadingAtRisk, setIsLoadingAtRisk] = useState(false);
  const [isExportingAtRisk, setIsExportingAtRisk] = useState(false);
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [isSendingReminder, setIsSendingReminder] = useState(false);

  useEffect(() => {
    setIsLoadingSections(true);
    void fetchLecturerCourseSections({ page_size: 100 })
      .then((data) => {
        setSections(data.results);
        if (data.results.length === 0) return;
        const preferredId =
          Number.isFinite(initialSectionId) &&
          initialSectionId > 0 &&
          data.results.some((section) => section.id === initialSectionId)
            ? initialSectionId
            : data.results[0].id;
        setSelectedSectionId(preferredId);
      })
      .catch((err) => {
        showError(err instanceof Error ? err.message : "Không thể tải danh sách lớp học phần.");
      })
      .finally(() => setIsLoadingSections(false));
  }, [initialSectionId, showError]);

  const loadProgress = useCallback(
    async (pageOverride?: number) => {
      if (!selectedSectionId) return;
      const targetPage = pageOverride ?? page;
      setIsLoadingProgress(true);
      try {
        const data = await fetchSectionProgress(selectedSectionId, {
          q: search,
          sort,
          page: targetPage,
          page_size: pageSize,
        });
        setSectionHeader(data.section);
        setSummary(data.summary);
        setDistribution(data.score_distribution);
        setStudents(data.results);
        setCount(data.count);
        setTotalPages(data.total_pages);
        setPage(data.page);
      } catch (err) {
        showError(err instanceof Error ? err.message : "Không thể tải tiến độ sinh viên.");
      } finally {
        setIsLoadingProgress(false);
      }
    },
    [page, pageSize, search, selectedSectionId, showError, sort],
  );

  useEffect(() => {
    if (!selectedSectionId) return;
    void loadProgress(1);
  }, [selectedSectionId, sort]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadAtRisk = useCallback(async () => {
    if (!selectedSectionId) return;
    setIsLoadingAtRisk(true);
    try {
      const data = await fetchSectionAtRisk(selectedSectionId, { q: search, min_risk_score: 40 });
      setAtRiskData(data);
    } catch (err) {
      showError(err instanceof Error ? err.message : "Không thể tải danh sách sinh viên có nguy cơ.");
      setAtRiskData(null);
    } finally {
      setIsLoadingAtRisk(false);
    }
  }, [search, selectedSectionId, showError]);

  useEffect(() => {
    if (!selectedSectionId) return;
    void loadAtRisk();
  }, [selectedSectionId, loadAtRisk]);

  const handleSearch = () => {
    setPage(1);
    void loadProgress(1);
  };

  const handleExportAtRisk = async () => {
    if (!selectedSectionId) return;
    setIsExportingAtRisk(true);
    try {
      await exportSectionAtRiskCsv(selectedSectionId);
      showSuccess("Đã xuất danh sách sinh viên có nguy cơ.");
    } catch (err) {
      showError(err instanceof Error ? err.message : "Không thể xuất CSV.");
    } finally {
      setIsExportingAtRisk(false);
    }
  };

  const handleExport = async () => {
    if (!selectedSectionId) return;
    setIsExporting(true);
    try {
      await exportSectionProgressCsv(selectedSectionId, { q: search, sort });
      showSuccess("Đã xuất file CSV tiến độ sinh viên.");
    } catch (err) {
      showError(err instanceof Error ? err.message : "Không thể xuất CSV.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleSendReminder = async (message: string) => {
    if (!selectedSectionId) return;
    setIsSendingReminder(true);
    try {
      const result = await sendSectionReminder(selectedSectionId, message);
      setShowReminderModal(false);
      showSuccess(`Đã gửi lời nhắc tới ${result.recipient_count} sinh viên.`);
    } catch (err) {
      showError(err instanceof Error ? err.message : "Không thể gửi lời nhắc.");
    } finally {
      setIsSendingReminder(false);
    }
  };

  const selectedSectionLabel = sections.find((section) => section.id === selectedSectionId);

  const maxDistribution = Math.max(...distribution.map((item) => item.count), 1);

  return (
    <div className="page-inner">
      <ToastStack toasts={toasts} onDismiss={dismiss} />

      <div className="mb-xl flex flex-col gap-md md:flex-row md:items-end md:justify-between">
        <div className="min-w-0 flex-1">
          <h1 className="mb-xs font-headline-lg text-headline-lg text-primary">
            Tiến độ sinh viên
          </h1>
          {sectionHeader ? (
            <div className="flex items-center gap-sm text-on-surface-variant">
              <span className="material-symbols-outlined text-[18px]">class</span>
              <p className="font-body-md text-body-md">
                Lớp: <span className="font-bold text-on-surface">{sectionHeader.display_title}</span>
                {" | "}
                Mã học phần:{" "}
                <span className="font-bold text-on-surface">{sectionHeader.subject_code}</span>
              </p>
            </div>
          ) : (
            <p className="text-on-surface-variant">Chọn lớp học phần để xem tiến độ sinh viên.</p>
          )}
        </div>
        <div className="flex shrink-0 gap-sm">
          <Button
            type="button"
            className="flex items-center gap-xs rounded-lg bg-primary px-md py-sm font-label-md text-label-md text-on-primary transition-colors hover:bg-primary/90 disabled:opacity-50"
            disabled={!selectedSectionId || isSendingReminder}
            onClick={() => setShowReminderModal(true)}
          >
            <span className="material-symbols-outlined text-[20px]">campaign</span>
            Nhắc nhở lớp
          </Button>
          <Button
            type="button"
            className="flex items-center gap-xs rounded-lg bg-surface-container-highest px-md py-sm font-label-md text-label-md text-on-surface transition-colors hover:bg-outline-variant disabled:opacity-50"
            disabled={!selectedSectionId || isExporting}
            onClick={() => void handleExport()}
          >
            <span className="material-symbols-outlined text-[20px]">download</span>
            Xuất CSV
          </Button>
        </div>
      </div>

      <div className="mb-lg rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md">
        <label className="mb-xs block font-label-md text-label-md text-on-surface-variant">
          Lớp học phần
        </label>
        <Select
          variant="filterWide"
          className="w-full md:max-w-xl"
          disabled={isLoadingSections || sections.length === 0}
          value={selectedSectionId ?? ""}
          onChange={(event) => {
            setSelectedSectionId(Number(event.target.value));
            setPage(1);
          }}
        >
          {sections.length === 0 ? (
            <option value="">Chưa có lớp học phần</option>
          ) : (
            sections.map((section) => (
              <option key={section.id} value={section.id}>
                {section.code} — {section.subject_name}
                {section.class_name ? ` (${section.class_name})` : ""}
              </option>
            ))
          )}
        </Select>
      </div>

      {summary && (
        <div className="mb-xl grid grid-cols-1 gap-md md:grid-cols-4">
          <StatCard
            icon="groups"
            label="Tổng số sinh viên"
            value={String(summary.total_students)}
            iconClass="bg-primary-fixed text-primary"
            valueClass="text-primary"
          />
          <StatCard
            icon="trending_up"
            label="Tiến độ trung bình"
            value={`${summary.average_progress}%`}
            iconClass="bg-secondary-fixed text-secondary"
            valueClass="text-secondary"
          />
          <StatCard
            icon="verified"
            label="Hoàn thành khóa học"
            value={`${summary.completed_count}/${summary.total_students}`}
            iconClass="bg-tertiary-fixed text-tertiary"
            valueClass="text-on-tertiary-container"
          />
          <StatCard
            icon="warning"
            label="Cảnh báo chậm trễ"
            value={String(summary.at_risk_count)}
            iconClass="bg-error-container text-on-error-container"
            valueClass="text-error"
          />
        </div>
      )}

      {atRiskData && (
        <section className="mb-xl rounded-xl border border-error/20 bg-error-container/10 p-lg">
          <div className="mb-md flex flex-col gap-sm md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="font-headline-sm text-headline-sm font-semibold text-error">
                Sinh viên có nguy cơ (đa tín hiệu)
              </h2>
              <p className="text-body-sm text-on-surface-variant">
                {atRiskData.summary.at_risk_count}/{atRiskData.summary.student_count} sinh viên ·{" "}
                {atRiskData.summary.high_risk_count} mức cao
              </p>
            </div>
            <Button
              className="rounded-lg border border-outline-variant px-md py-sm text-body-sm"
              disabled={!selectedSectionId || isExportingAtRisk}
              onClick={() => void handleExportAtRisk()}
              type="button"
            >
              {isExportingAtRisk ? "Đang xuất..." : "Xuất CSV at-risk"}
            </Button>
          </div>

          {isLoadingAtRisk ? (
            <p className="text-on-surface-variant">Đang tải...</p>
          ) : atRiskData.results.length === 0 ? (
            <p className="text-on-surface-variant">Không có sinh viên nào vượt ngưỡng nguy cơ.</p>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-outline-variant/40 bg-surface-container-lowest">
              <table className="w-full min-w-[720px] border-collapse text-left text-body-sm">
                <thead className="bg-surface-container-high text-on-surface-variant">
                  <tr>
                    <th className="px-md py-sm">MSSV</th>
                    <th className="px-md py-sm">Họ tên</th>
                    <th className="px-md py-sm">Risk</th>
                    <th className="px-md py-sm">Tiến độ</th>
                    <th className="px-md py-sm">Điểm TK</th>
                    <th className="px-md py-sm">Tín hiệu</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/20">
                  {atRiskData.results.slice(0, 8).map((row: AtRiskStudentRow) => (
                    <tr key={row.enrollment_id}>
                      <td className="px-md py-sm">{row.student_code}</td>
                      <td className="px-md py-sm">{row.student_name}</td>
                      <td className="px-md py-sm">
                        <span className="font-semibold text-error">{row.risk_score}</span>{" "}
                        <span className="text-on-surface-variant">({row.risk_level_label})</span>
                      </td>
                      <td className="px-md py-sm">{row.progress_percent}%</td>
                      <td className="px-md py-sm">{row.final_grade ?? "—"}</td>
                      <td className="px-md py-sm text-on-surface-variant">
                        {row.signals.map((signal) => signal.label).join("; ")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      <div className="rounded-t-xl border-x border-t border-outline-variant/50 bg-surface-container-lowest p-md">
        <div className="flex flex-col items-center justify-between gap-md md:flex-row">
          <div className="flex w-full items-center gap-md md:w-auto">
            <div className="relative min-w-0 flex-1 md:w-80">
              <span className="material-symbols-outlined absolute left-sm top-1/2 -translate-y-1/2 text-on-surface-variant">
                search
              </span>
              <Input
                className="pl-xl"
                placeholder="Tìm tên sinh viên hoặc MSSV..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") handleSearch();
                }}
              />
            </div>
            <Button
              type="button"
              className="rounded-lg border border-outline-variant px-md py-sm font-label-md text-label-md text-on-surface transition-colors hover:bg-surface-container"
              onClick={handleSearch}
            >
              Tìm kiếm
            </Button>
          </div>
          <div className="flex w-full items-center gap-md overflow-x-auto pb-xs md:w-auto md:pb-0">
            <span className="whitespace-nowrap font-label-md text-label-md text-on-surface-variant">
              Sắp xếp theo:
            </span>
            <Select
              variant="filter"
              className="shrink-0"
              value={sort}
              onChange={(event) => {
                setSort(event.target.value as ProgressSort);
                setPage(1);
              }}
            >
              <option value="progress_desc">Tiến độ (Cao đến thấp)</option>
              <option value="progress_asc">Tiến độ (Thấp đến cao)</option>
              <option value="name_asc">Tên (A-Z)</option>
              <option value="student_code">Mã sinh viên</option>
            </Select>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-b-xl border border-outline-variant/50 bg-surface-container-lowest shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-outline-variant/50 bg-surface-container">
                <th className="w-16 px-lg py-md font-label-md text-label-md text-on-surface-variant">STT</th>
                <th className="px-lg py-md font-label-md text-label-md text-on-surface-variant">MSSV</th>
                <th className="px-lg py-md font-label-md text-label-md text-on-surface-variant">Họ và tên</th>
                <th className="w-64 px-lg py-md font-label-md text-label-md text-on-surface-variant">
                  % Tiến độ học tập
                </th>
                <th className="px-lg py-md font-label-md text-label-md text-on-surface-variant">Tổng điểm</th>
                <th className="px-lg py-md text-right font-label-md text-label-md text-on-surface-variant">
                  Hành động
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/20">
              {isLoadingProgress ? (
                <tr>
                  <td colSpan={6} className="px-lg py-xl text-center text-on-surface-variant">
                    Đang tải dữ liệu...
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-lg py-xl text-center text-on-surface-variant">
                    {selectedSectionId
                      ? EMPTY_LIST.student
                      : "Vui lòng chọn lớp học phần."}
                  </td>
                </tr>
              ) : (
                students.map((student, index) => (
                  <tr key={student.enrollment_id} className="group transition-colors hover:bg-surface-container-low">
                    <td className="px-lg py-md font-body-md text-body-md">
                      {String((page - 1) * pageSize + index + 1).padStart(2, "0")}
                    </td>
                    <td className="px-lg py-md font-body-md text-body-md font-medium">{student.student_code}</td>
                    <td className="px-lg py-md">
                      <div className="flex items-center gap-sm">
                        <div
                          className={`flex h-8 w-8 items-center justify-center rounded-full text-[12px] font-bold ${avatarClass(index)}`}
                        >
                          {student.student_initials}
                        </div>
                        <span className="font-body-md text-body-md font-semibold text-on-surface">
                          {student.student_name}
                        </span>
                      </div>
                    </td>
                    <td className="px-lg py-md">
                      <div className="flex items-center gap-sm">
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-container-highest">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${progressBarClass(student.progress_percent, student.is_at_risk)}`}
                            style={{ width: `${student.progress_percent}%` }}
                          />
                        </div>
                        <span
                          className={`font-label-md text-label-md font-bold ${progressTextClass(student.progress_percent, student.is_at_risk)}`}
                        >
                          {student.progress_percent}%
                        </span>
                      </div>
                    </td>
                    <td className="px-lg py-md">
                      <span
                        className={`font-headline-sm text-headline-sm font-bold ${student.is_at_risk ? "text-error" : "text-primary"}`}
                      >
                        {student.final_grade ?? "—"}
                      </span>
                    </td>
                    <td className="px-lg py-md text-right">
                      <div className="flex items-center justify-end gap-sm">
                        {student.is_at_risk && (
                          <span
                            className="material-symbols-outlined text-[20px] text-error"
                            title="Cảnh báo tiến độ thấp"
                          >
                            warning
                          </span>
                        )}
                        <Link
                          href={`/giang-vien/tien-do/sinh-vien?section_id=${selectedSectionId}&enrollment_id=${student.enrollment_id}`}
                          className="rounded bg-secondary-container px-md py-xs font-label-md text-label-md text-on-secondary-container transition-all hover:brightness-95"
                        >
                          Chi tiết
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {count > 0 && (
          <div className="flex items-center justify-between border-t border-outline-variant/50 bg-surface-container-low px-lg py-md">
            <span className="font-body-sm text-body-sm text-on-surface-variant">
              Hiển thị {students.length} trên tổng số {count} sinh viên
            </span>
            <div className="flex items-center gap-xs">
              <button
                type="button"
                className="rounded p-xs text-on-surface-variant transition-colors hover:bg-surface-container-high disabled:opacity-50"
                disabled={page <= 1}
                onClick={() => void loadProgress(page - 1)}
              >
                <span className="material-symbols-outlined">chevron_left</span>
              </button>
              <span className="px-sm font-label-md text-label-md">
                {page} / {Math.max(totalPages, 1)}
              </span>
              <button
                type="button"
                className="rounded p-xs text-on-surface-variant transition-colors hover:bg-surface-container-high disabled:opacity-50"
                disabled={page >= totalPages}
                onClick={() => void loadProgress(page + 1)}
              >
                <span className="material-symbols-outlined">chevron_right</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {distribution.length > 0 && summary && summary.total_students > 0 && (
        <div className="mt-xl grid grid-cols-1 gap-xl md:grid-cols-2">
          <div className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-lg shadow-sm">
            <h3 className="mb-md font-headline-sm text-headline-sm text-on-surface">Phân bố điểm số</h3>
            <div className="flex h-48 items-end justify-between gap-sm border-b border-outline-variant/50 px-md pb-md">
              {distribution.map((bucket) => (
                <div
                  key={bucket.bucket}
                  className={`flex w-1/5 flex-col items-center rounded-t-lg ${distributionBarClass(bucket.bucket)}`}
                  style={{
                    height: `${Math.max((bucket.count / maxDistribution) * 100, bucket.count > 0 ? 12 : 4)}%`,
                  }}
                >
                  {bucket.count > 0 && (
                    <span className="-mt-6 text-[10px] font-bold">{bucket.count} sv</span>
                  )}
                </div>
              ))}
            </div>
            <div className="mt-xs flex justify-between px-md text-[10px] font-bold text-on-surface-variant">
              {distribution.map((bucket) => (
                <span key={bucket.bucket} className="w-1/5 text-center">
                  {bucket.label}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-lg shadow-sm">
            <h3 className="mb-md font-headline-sm text-headline-sm text-on-surface">Tóm tắt lớp học</h3>
            <div className="space-y-md text-body-md text-on-surface-variant">
              <p>
                Lớp có <strong className="text-on-surface">{summary.total_materials}</strong> học liệu đang theo dõi
                tiến độ.
              </p>
              <p>
                <strong className="text-on-surface">{summary.at_risk_count}</strong> sinh viên cần theo dõi (tiến độ
                dưới 50%).
              </p>
              <p>
                <strong className="text-on-surface">{summary.completed_count}</strong> sinh viên đã hoàn thành toàn bộ
                học liệu.
              </p>
            </div>
          </div>
        </div>
      )}
      <SectionReminderModal
        open={showReminderModal}
        sectionLabel={
          selectedSectionLabel
            ? `${selectedSectionLabel.code} — ${selectedSectionLabel.subject_name}`
            : null
        }
        isSubmitting={isSendingReminder}
        onClose={() => setShowReminderModal(false)}
        onSubmit={handleSendReminder}
      />
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  iconClass,
  valueClass,
}: {
  icon: string;
  label: string;
  value: string;
  iconClass: string;
  valueClass: string;
}) {
  return (
    <div className="flex items-center gap-md rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md shadow-sm">
      <div className={`flex h-12 w-12 items-center justify-center rounded-full ${iconClass}`}>
        <span className="material-symbols-outlined">{icon}</span>
      </div>
      <div>
        <p className="font-label-md text-label-md text-on-surface-variant">{label}</p>
        <p className={`font-headline-sm text-headline-sm ${valueClass}`}>{value}</p>
      </div>
    </div>
  );
}
