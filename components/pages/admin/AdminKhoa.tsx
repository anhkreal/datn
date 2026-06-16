"use client";

import { useCallback, useEffect, useState } from "react";
import { FacultyBulkImportModal } from "@/components/pages/admin/faculties/FacultyBulkImportModal";
import { FacultyFormModal } from "@/components/pages/admin/faculties/FacultyFormModal";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ToastStack } from "@/components/ui/ToastStack";
import { Input } from "@/components/ui/Input";
import { useConfirmDialog } from "@/hooks/useConfirmDialog";
import { useToast } from "@/hooks/useToast";
import { EMPTY_LIST } from "@/lib/uiCopy";
import {
  bulkCreateFaculties,
  createFaculty,
  deleteFaculty,
  fetchFaculties,
  updateFaculty,
} from "@/lib/api/faculties";
import type { Faculty, FacultyFormPayload } from "@/lib/api/faculties.types";

function formatDate(value: string): string {
  const [datePart] = value.split(" ");
  if (!datePart) return value;
  const [year, month, day] = datePart.split("-");
  if (!year || !month || !day) return value;
  return `${day}/${month}/${year}`;
}

export function AdminKhoaContent() {
  const [faculties, setFaculties] = useState<Faculty[]>([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [pageSize] = useState(10);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const { toasts, showSuccess, showError, dismiss } = useToast();
  const { confirm, dialogProps } = useConfirmDialog();

  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [selectedFaculty, setSelectedFaculty] = useState<Faculty | null>(null);
  const [bulkOpen, setBulkOpen] = useState(false);

  const loadFaculties = useCallback(
    async (pageOverride?: number) => {
      const targetPage = pageOverride ?? page;
      setIsLoading(true);
      try {
        const data = await fetchFaculties({
          q: search,
          is_active: statusFilter,
          page: targetPage,
          page_size: pageSize,
        });
        setFaculties(data.results);
        setCount(data.count);
        setTotalPages(data.total_pages);
        if (pageOverride !== undefined) {
          setPage(pageOverride);
        }
      } catch (err) {
        showError(err instanceof Error ? err.message : "Không thể tải danh sách.");
      } finally {
        setIsLoading(false);
      }
    },
    [page, pageSize, search, statusFilter, showError],
  );

  useEffect(() => {
    void loadFaculties();
  }, [loadFaculties]);

  const handleSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setPage(1);
    void loadFaculties(1);
  };

  const handleSave = async (payload: FacultyFormPayload) => {
    if (formMode === "create") {
      await createFaculty(payload);
      showSuccess("Đã thêm khoa mới.");
      await loadFaculties(1);
      return;
    }

    if (selectedFaculty) {
      await updateFaculty(selectedFaculty.id, payload);
      showSuccess("Đã cập nhật khoa.");
      await loadFaculties();
    }
  };

  const handleDelete = async (faculty: Faculty) => {
    const confirmed = await confirm({
      title: "Xóa khoa",
      message: `Bạn có chắc muốn xóa khoa "${faculty.name}" (${faculty.code})?\nHành động này không thể hoàn tác.`,
      confirmLabel: "Xóa",
    });
    if (!confirmed) return;

    try {
      await deleteFaculty(faculty.id);
      showSuccess("Đã xóa khoa.");
      await loadFaculties();
    } catch (err) {
      showError(err instanceof Error ? err.message : "Không thể xóa khoa.");
    }
  };

  const handleBulkImport = async (items: FacultyFormPayload[]) => {
    const result = await bulkCreateFaculties(items);
    if (result.created_count === 0) {
      const detail = result.errors[0]?.detail ?? "Import thất bại.";
      throw new Error(detail);
    }
    if (result.error_count > 0) {
      showSuccess(
        `Import thành công ${result.created_count}/${items.length} khoa. ${result.error_count} dòng lỗi.`,
      );
    } else {
      showSuccess(`Đã import ${result.created_count} khoa.`);
    }
    await loadFaculties(1);
  };

  const start = count === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, count);

  return (
    <>
      <header className="mb-xl">
        <h2 className="font-headline-lg text-headline-lg font-bold text-primary mb-xs">
          Khoa / Viện
        </h2>
        <p className="text-on-surface-variant font-body-md max-w-3xl">
          Danh sách khoa, viện trong trường.
        </p>
      </header>

      <section className="bg-surface-container-lowest p-lg rounded-xl shadow-sm mb-lg flex flex-col md:flex-row items-center justify-between gap-md border border-outline-variant/50">
        <form
          className="flex flex-wrap items-center gap-md w-full md:w-auto"
          onSubmit={handleSearchSubmit}
        >
          <div className="relative min-w-[280px] flex-1 md:flex-none">
            <span className="material-symbols-outlined absolute left-md top-1/2 -translate-y-1/2 text-outline">
              search
            </span>
            <Input
              className="w-full pl-xl pr-md py-sm border border-outline-variant rounded-lg focus:border-primary focus:ring-1 focus:ring-primary outline-none text-body-sm"
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm theo mã khoa, tên khoa..."
              value={search}
            />
          </div>
          <Select
            variant="filterCompact"
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            value={statusFilter}
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="true">Đang hoạt động</option>
            <option value="false">Ngừng hoạt động</option>
          </Select>
          <Button
            className="px-md py-sm rounded-lg border border-outline-variant hover:bg-surface-container-high text-body-sm"
            type="submit"
          >
            Lọc
          </Button>
        </form>

        <div className="flex items-center gap-md w-full md:w-auto justify-end">
          <Button
            className="flex items-center gap-xs px-lg py-sm bg-secondary text-white rounded-lg font-bold hover:brightness-110 active:scale-95 transition-all text-body-sm"
            onClick={() => {
              setFormMode("create");
              setSelectedFaculty(null);
              setFormOpen(true);
            }}
            type="button"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            Thêm thủ công
          </Button>
          <Button
            className="flex items-center gap-xs px-lg py-sm bg-primary text-white rounded-lg font-bold hover:brightness-125 active:scale-95 transition-all text-body-sm"
            onClick={() => setBulkOpen(true)}
            type="button"
          >
            <span className="material-symbols-outlined text-[18px]">upload_file</span>
            Nhập CSV
          </Button>
        </div>
      </section>

      <div className="bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant/50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[960px]">
            <thead>
              <tr className="bg-surface-container-low text-primary font-bold border-b border-outline-variant">
                <th className="px-md py-md font-label-md">STT</th>
                <th className="px-md py-md font-label-md">Mã khoa</th>
                <th className="px-md py-md font-label-md">Tên khoa</th>
                <th className="px-md py-md font-label-md">Mô tả</th>
                <th className="px-md py-md font-label-md text-center">Số ngành</th>
                <th className="px-md py-md font-label-md">Ngày tạo</th>
                <th className="px-md py-md font-label-md">Trạng thái</th>
                <th className="px-md py-md font-label-md text-center">Hành động</th>
              </tr>
            </thead>
            <tbody className="text-on-surface-variant font-body-sm">
              {isLoading ? (
                <tr>
                  <td className="px-md py-xl text-center" colSpan={8}>
                    Đang tải dữ liệu...
                  </td>
                </tr>
              ) : faculties.length === 0 ? (
                <tr>
                  <td className="px-md py-xl text-center" colSpan={8}>
                    {EMPTY_LIST.faculty}
                  </td>
                </tr>
              ) : (
                faculties.map((faculty, index) => (
                  <tr
                    className="hover:bg-surface-container-high transition-colors"
                    key={faculty.id}
                  >
                    <td className="px-md py-md">{String(start + index).padStart(2, "0")}</td>
                    <td className="px-md py-md font-semibold text-primary">{faculty.code}</td>
                    <td className="px-md py-md font-semibold text-on-surface">{faculty.name}</td>
                    <td className="px-md py-md max-w-[280px] truncate" title={faculty.description ?? ""}>
                      {faculty.description || "—"}
                    </td>
                    <td className="px-md py-md text-center">{faculty.major_count}</td>
                    <td className="px-md py-md">{formatDate(faculty.created_at)}</td>
                    <td className="px-md py-md">
                      <span
                        className={`inline-flex items-center gap-xs px-sm py-xs rounded-full text-[12px] font-bold ${
                          faculty.is_active
                            ? "bg-tertiary-container/10 text-on-tertiary-container"
                            : "bg-surface-container-highest text-on-surface-variant"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            faculty.is_active ? "bg-on-tertiary-container" : "bg-outline"
                          }`}
                        />
                        {faculty.is_active ? "Đang hoạt động" : "Ngừng hoạt động"}
                      </span>
                    </td>
                    <td className="px-md py-md text-center">
                      <div className="flex items-center justify-center gap-sm">
                        <button
                          className="text-secondary hover:scale-110 transition-transform"
                          onClick={() => {
                            setFormMode("edit");
                            setSelectedFaculty(faculty);
                            setFormOpen(true);
                          }}
                          title="Chỉnh sửa"
                          type="button"
                        >
                          <span className="material-symbols-outlined">edit</span>
                        </button>
                        <button
                          className="text-error hover:scale-110 transition-transform"
                          onClick={() => void handleDelete(faculty)}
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
            Hiển thị {start} - {end} trong tổng số {count} khoa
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

      <FacultyFormModal
        faculty={selectedFaculty}
        mode={formMode}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSave}
        open={formOpen}
      />

      <FacultyBulkImportModal
        onClose={() => setBulkOpen(false)}
        onImport={handleBulkImport}
        open={bulkOpen}
      />

      <ConfirmDialog {...dialogProps} />
      <ToastStack onDismiss={dismiss} toasts={toasts} />
    </>
  );
}
