"use client";

import { useCallback, useEffect, useState } from "react";
import { CurriculumBulkImportModal } from "@/components/pages/admin/curricula/CurriculumBulkImportModal";
import { CurriculumDetailModal } from "@/components/pages/admin/curricula/CurriculumDetailModal";
import { CurriculumFormModal } from "@/components/pages/admin/curricula/CurriculumFormModal";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ToastStack } from "@/components/ui/ToastStack";
import { Input } from "@/components/ui/Input";
import { useConfirmDialog } from "@/hooks/useConfirmDialog";
import { useToast } from "@/hooks/useToast";
import { EMPTY_LIST } from "@/lib/uiCopy";
import {
  bulkImportCurriculum,
  bulkImportCurriculumSubjects,
  createCurriculum,
  deleteCurriculum,
  fetchCohorts,
  fetchCurricula,
  fetchCurriculumStats,
  fetchMajors,
  updateCurriculum,
} from "@/lib/api/curricula";
import type {
  CohortOption,
  Curriculum,
  CurriculumFormPayload,
  CurriculumStats,
  CurriculumStatus,
  MajorOption,
} from "@/lib/api/curricula.types";

function formatDate(value: string): string {
  const [datePart] = value.split(" ");
  if (!datePart) return value;
  const [year, month, day] = datePart.split("-");
  if (!year || !month || !day) return value;
  return `${day}/${month}/${year}`;
}

function statusBadgeClass(status: CurriculumStatus): string {
  return status === "active"
    ? "bg-tertiary-container/10 text-on-tertiary-container"
    : "bg-surface-container-highest text-on-surface-variant";
}

export function AdminCtdtContent() {
  const [curricula, setCurricula] = useState<Curriculum[]>([]);
  const [majors, setMajors] = useState<MajorOption[]>([]);
  const [cohorts, setCohorts] = useState<CohortOption[]>([]);
  const [stats, setStats] = useState<CurriculumStats | null>(null);

  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [pageSize] = useState(10);

  const [search, setSearch] = useState("");
  const [majorFilter, setMajorFilter] = useState("all");
  const [startYearFilter, setStartYearFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [isLoading, setIsLoading] = useState(true);
  const { toasts, showSuccess, showError, dismiss } = useToast();
  const { confirm, dialogProps } = useConfirmDialog();

  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [selectedCurriculum, setSelectedCurriculum] = useState<Curriculum | null>(null);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkInitialMode, setBulkInitialMode] = useState<"dut" | "subjects">("dut");
  const [bulkInitialCurriculumId, setBulkInitialCurriculumId] = useState<number | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailCurriculumId, setDetailCurriculumId] = useState<number | null>(null);

  useEffect(() => {
    void fetchMajors()
      .then(setMajors)
      .catch(() => setMajors([]));
    void fetchCohorts()
      .then(setCohorts)
      .catch(() => setCohorts([]));
    void fetchCurriculumStats()
      .then(setStats)
      .catch(() => setStats(null));
  }, []);

  const loadCurricula = useCallback(
    async (pageOverride?: number) => {
      const targetPage = pageOverride ?? page;
      setIsLoading(true);
      try {
        const data = await fetchCurricula({
          q: search,
          major: majorFilter,
          start_year: startYearFilter,
          status: statusFilter,
          page: targetPage,
          page_size: pageSize,
        });
        setCurricula(data.results);
        setCount(data.count);
        setTotalPages(data.total_pages);
        if (pageOverride !== undefined) setPage(pageOverride);
      } catch (err) {
        showError(err instanceof Error ? err.message : "Không thể tải danh sách CTĐT.");
      } finally {
        setIsLoading(false);
      }
    },
    [majorFilter, page, pageSize, search, showError, startYearFilter, statusFilter],
  );

  const refreshStats = useCallback(async () => {
    try {
      setStats(await fetchCurriculumStats());
    } catch {
      // ignore stats refresh errors
    }
  }, []);

  useEffect(() => {
    void loadCurricula();
  }, [loadCurricula]);

  const handleSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setPage(1);
    void loadCurricula(1);
  };

  const handleSave = async (payload: CurriculumFormPayload) => {
    if (formMode === "create") {
      await createCurriculum(payload);
      showSuccess("Đã thêm chương trình đào tạo.");
      await loadCurricula(1);
      await refreshStats();
      return;
    }

    if (selectedCurriculum) {
      await updateCurriculum(selectedCurriculum.id, payload);
      showSuccess("Đã cập nhật chương trình đào tạo.");
      await loadCurricula();
      await refreshStats();
    }
  };

  const handleDelete = async (curriculum: Curriculum) => {
    const confirmed = await confirm({
      title: "Xóa chương trình đào tạo",
      message: `Bạn có chắc muốn xóa CTĐT "${curriculum.display_name}" (${curriculum.framework_code})?\nHành động này không thể hoàn tác.`,
      confirmLabel: "Xóa",
    });
    if (!confirmed) return;

    try {
      await deleteCurriculum(curriculum.id);
      showSuccess("Đã xóa chương trình đào tạo.");
      if (detailCurriculumId === curriculum.id) {
        setDetailOpen(false);
        setDetailCurriculumId(null);
      }
      await loadCurricula();
      await refreshStats();
    } catch (err) {
      showError(err instanceof Error ? err.message : "Không thể xóa CTĐT.");
    }
  };

  const openDetail = (curriculum: Curriculum) => {
    setDetailCurriculumId(curriculum.id);
    setDetailOpen(true);
  };

  const openBulkImport = (mode: "dut" | "subjects" = "dut", curriculumId: number | null = null) => {
    setBulkInitialMode(mode);
    setBulkInitialCurriculumId(curriculumId);
    setBulkOpen(true);
  };

  const handleDetailEdit = (curriculum: Curriculum) => {
    setDetailOpen(false);
    setFormMode("edit");
    setSelectedCurriculum(curriculum);
    setFormOpen(true);
  };

  const handleDetailImportSubjects = (curriculum: Curriculum) => {
    setDetailOpen(false);
    openBulkImport("subjects", curriculum.id);
  };

  const handleBulkImportDut = async (payload: {
    metadata: Parameters<typeof bulkImportCurriculum>[0]["metadata"];
    subjects: Parameters<typeof bulkImportCurriculum>[0]["subjects"];
  }) => {
    const result = await bulkImportCurriculum(payload);
    const warningNote =
      result.warning_count && result.warning_count > 0
        ? ` (${result.warning_count} quan hệ học phần bị bỏ qua vì thiếu mã)`
        : "";
    showSuccess(
      `Đã import CTĐT ${result.created.framework_code} với ${result.subject_count} học phần.${warningNote}`,
    );
    await loadCurricula(1);
    await refreshStats();
  };

  const handleBulkImportSubjects = async (payload: {
    curriculumId: number;
    subjects: Parameters<typeof bulkImportCurriculumSubjects>[1];
  }) => {
    const result = await bulkImportCurriculumSubjects(payload.curriculumId, payload.subjects);
    const warningNote =
      result.warning_count && result.warning_count > 0
        ? ` (${result.warning_count} quan hệ học phần bị bỏ qua vì thiếu mã)`
        : "";
    showSuccess(
      `Đã thêm học phần vào CTĐT ${result.curriculum.framework_code}. Tổng: ${result.subject_count} HP.${warningNote}`,
    );
    await loadCurricula();
    await refreshStats();
  };

  const startYearOptions = Array.from(
    new Set(cohorts.map((cohort) => String(cohort.start_year))),
  ).sort((a, b) => Number(b) - Number(a));

  const start = count === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, count);

  return (
    <>
      <header className="mb-xl">
        <h2 className="font-headline-lg text-headline-lg font-bold text-primary mb-xs">
          Chương trình đào tạo
        </h2>
        <p className="text-on-surface-variant font-body-md max-w-3xl">
          Khung CTĐT và danh sách học phần trong từng khung.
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
              placeholder="Tìm theo mã khung, chương trình, ngành..."
              value={search}
            />
          </div>

          <Select
            variant="filterWide"
            onChange={(e) => {
              setMajorFilter(e.target.value);
              setPage(1);
            }}
            value={majorFilter}
          >
            <option value="all">Tất cả ngành</option>
            {majors.map((major) => (
              <option key={major.id} value={major.code}>
                {major.code} — {major.name}
              </option>
            ))}
          </Select>

          <Select
            variant="filterCompact"
            onChange={(e) => {
              setStartYearFilter(e.target.value);
              setPage(1);
            }}
            value={startYearFilter}
          >
            <option value="all">Tất cả khóa</option>
            {startYearOptions.map((year) => (
              <option key={year} value={year}>
                Khóa {year}
              </option>
            ))}
          </Select>

          <Select
            variant="filterCompact"
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            value={statusFilter}
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="active">Đang áp dụng</option>
            <option value="deprecated">Ngừng áp dụng</option>
          </Select>

          <Button
            className="px-md py-sm rounded-lg border border-outline-variant hover:bg-surface-container-high text-body-sm"
            type="submit"
          >
            Lọc
          </Button>
        </form>

        <div className="flex items-center gap-md w-full lg:w-auto justify-end">
          <Button
            className="flex items-center gap-xs px-lg py-sm bg-secondary text-white rounded-lg font-bold hover:brightness-110 active:scale-95 transition-all text-body-sm"
            onClick={() => {
              setFormMode("create");
              setSelectedCurriculum(null);
              setFormOpen(true);
            }}
            type="button"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            Thêm chương trình
          </Button>
          <Button
            className="flex items-center gap-xs px-lg py-sm bg-primary text-white rounded-lg font-bold hover:brightness-125 active:scale-95 transition-all text-body-sm"
            onClick={() => openBulkImport("dut")}
            type="button"
          >
            <span className="material-symbols-outlined text-[18px]">upload_file</span>
            Nhập CSV
          </Button>
        </div>
      </section>

      <div className="bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant/50 overflow-hidden mb-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[960px]">
            <thead>
              <tr className="bg-surface-container-low text-primary font-bold border-b border-outline-variant">
                <th className="px-md py-md font-label-md">STT</th>
                <th className="px-md py-md font-label-md">Mã khung</th>
                <th className="px-md py-md font-label-md">Tên CT / Khung ngành</th>
                <th className="px-md py-md font-label-md text-center">Tổng TC</th>
                <th className="px-md py-md font-label-md text-center">Số HP</th>
                <th className="px-md py-md font-label-md">Khóa tuyển</th>
                <th className="px-md py-md font-label-md">Ngày cập nhật</th>
                <th className="px-md py-md font-label-md">Trạng thái</th>
                <th className="px-md py-md font-label-md text-center">Hành động</th>
              </tr>
            </thead>
            <tbody className="text-on-surface-variant font-body-sm">
              {isLoading ? (
                <tr>
                  <td className="px-md py-xl text-center" colSpan={9}>
                    Đang tải dữ liệu...
                  </td>
                </tr>
              ) : curricula.length === 0 ? (
                <tr>
                  <td className="px-md py-xl text-center" colSpan={9}>
                    {EMPTY_LIST.curriculum}
                  </td>
                </tr>
              ) : (
                curricula.map((curriculum, index) => (
                  <tr
                    className="hover:bg-surface-container-high transition-colors cursor-pointer"
                    key={curriculum.id}
                    onClick={() => openDetail(curriculum)}
                    title="Xem chi tiết chương trình đào tạo"
                  >
                    <td className="px-md py-md">{String(start + index).padStart(2, "0")}</td>
                    <td className="px-md py-md font-mono font-semibold text-primary">
                      {curriculum.framework_code}
                    </td>
                    <td className="px-md py-md">
                      <p className="font-semibold text-on-surface">{curriculum.display_name}</p>
                      <p className="text-body-sm text-on-surface-variant">
                        {curriculum.major_code} — {curriculum.major_name}
                      </p>
                    </td>
                    <td className="px-md py-md text-center">{curriculum.total_credits}</td>
                    <td className="px-md py-md text-center">{curriculum.subject_count}</td>
                    <td className="px-md py-md">{curriculum.cohort_label}</td>
                    <td className="px-md py-md">{formatDate(curriculum.updated_at)}</td>
                    <td className="px-md py-md">
                      <span
                        className={`inline-flex items-center gap-xs px-sm py-xs rounded-full text-[12px] font-bold ${statusBadgeClass(curriculum.status)}`}
                      >
                        {curriculum.status_label}
                      </span>
                    </td>
                    <td className="px-md py-md text-center">
                      <div
                        className="flex items-center justify-center gap-sm"
                        onClick={(event) => event.stopPropagation()}
                        onKeyDown={(event) => event.stopPropagation()}
                      >
                        <button
                          className="text-primary hover:scale-110 transition-transform"
                          onClick={() => openDetail(curriculum)}
                          title="Xem chi tiết"
                          type="button"
                        >
                          <span className="material-symbols-outlined">visibility</span>
                        </button>
                        <button
                          className="text-secondary hover:scale-110 transition-transform"
                          onClick={() => {
                            setFormMode("edit");
                            setSelectedCurriculum(curriculum);
                            setFormOpen(true);
                          }}
                          title="Chỉnh sửa"
                          type="button"
                        >
                          <span className="material-symbols-outlined">edit</span>
                        </button>
                        <button
                          className="text-error hover:scale-110 transition-transform"
                          onClick={() => void handleDelete(curriculum)}
                          title="Xóa"
                          type="button"
                        >
                          <span className="material-symbols-outlined">delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <footer className="p-md bg-surface-container-low flex flex-col sm:flex-row items-center justify-between gap-md">
          <span className="text-body-sm text-on-surface-variant">
            Hiển thị {start} - {end} trong tổng số {count} chương trình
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-lg">
        <div className="p-lg bg-surface-container-lowest rounded-xl border border-outline-variant flex items-center gap-md">
          <div className="w-12 h-12 bg-secondary-container text-on-secondary-container rounded-full flex items-center justify-center">
            <span className="material-symbols-outlined">library_books</span>
          </div>
          <div>
            <p className="text-xs font-bold text-outline uppercase">Tổng số học phần</p>
            <h4 className="text-headline-md font-bold text-primary">
              {stats?.total_subjects ?? "—"}
            </h4>
          </div>
        </div>
        <div className="p-lg bg-surface-container-lowest rounded-xl border border-outline-variant flex items-center gap-md">
          <div className="w-12 h-12 bg-tertiary-fixed-dim/20 text-on-tertiary-container rounded-full flex items-center justify-center">
            <span className="material-symbols-outlined">people</span>
          </div>
          <div>
            <p className="text-xs font-bold text-outline uppercase">Sinh viên đang hoạt động</p>
            <h4 className="text-headline-md font-bold text-primary">
              {stats?.active_students ?? "—"}
            </h4>
          </div>
        </div>
        <div className="p-lg bg-surface-container-lowest rounded-xl border border-outline-variant flex items-center gap-md">
          <div className="w-12 h-12 bg-error-container text-on-error-container rounded-full flex items-center justify-center">
            <span className="material-symbols-outlined">update</span>
          </div>
          <div>
            <p className="text-xs font-bold text-outline uppercase">Khung sắp hết hạn</p>
            <h4 className="text-headline-md font-bold text-error">
              {stats?.expiring_frameworks ?? "—"}
            </h4>
          </div>
        </div>
      </div>

      <CurriculumDetailModal
        curriculumId={detailCurriculumId}
        onClose={() => {
          setDetailOpen(false);
          setDetailCurriculumId(null);
        }}
        onDelete={(curriculum) => void handleDelete(curriculum)}
        onEdit={handleDetailEdit}
        onImportSubjects={handleDetailImportSubjects}
        open={detailOpen}
      />

      <CurriculumFormModal
        curriculum={selectedCurriculum}
        majors={majors}
        mode={formMode}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSave}
        open={formOpen}
      />

      <CurriculumBulkImportModal
        curricula={curricula}
        initialCurriculumId={bulkInitialCurriculumId}
        initialMode={bulkInitialMode}
        onClose={() => {
          setBulkOpen(false);
          setBulkInitialMode("dut");
          setBulkInitialCurriculumId(null);
        }}
        onImportDut={handleBulkImportDut}
        onImportSubjects={handleBulkImportSubjects}
        open={bulkOpen}
      />

      <ConfirmDialog {...dialogProps} />
      <ToastStack onDismiss={dismiss} toasts={toasts} />
    </>
  );
}
