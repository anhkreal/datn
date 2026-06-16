"use client";

import { useCallback, useEffect, useState } from "react";
import { AccountFormModal } from "@/components/pages/admin/accounts/AccountFormModal";
import { BulkImportModal } from "@/components/pages/admin/accounts/BulkImportModal";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ToastStack } from "@/components/ui/ToastStack";
import { Input } from "@/components/ui/Input";
import { useConfirmDialog } from "@/hooks/useConfirmDialog";
import { EMPTY_LIST } from "@/lib/uiCopy";
import {
  bulkCreateUsers,
  createUser,
  deleteUser,
  fetchUsers,
  updateUser,
} from "@/lib/api/users";
import type { AccountImportRole } from "@/lib/api/csvAccounts";
import type { AdminUser, UserFormPayload } from "@/lib/api/users.types";

function formatDate(value: string): string {
  const [datePart] = value.split(" ");
  if (!datePart) return value;
  const [year, month, day] = datePart.split("-");
  if (!year || !month || !day) return value;
  return `${day}/${month}/${year}`;
}

function curriculumLabel(user: AdminUser): string {
  if (user.role !== "student") return "—";
  return user.profile?.curriculum_name?.trim() || "Chưa gán";
}

function roleBadgeClass(role: AdminUser["role"]): string {
  switch (role) {
    case "admin":
      return "bg-secondary-container text-on-secondary-container";
    case "lecturer":
      return "bg-primary-fixed text-on-primary-fixed-variant";
    default:
      return "bg-surface-container-highest text-on-surface-variant";
  }
}

export function AdminTaiKhoanContent() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [pageSize] = useState(10);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const { toasts, showSuccess, showError, dismiss } = useToast();
  const { confirm, dialogProps } = useConfirmDialog();

  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [bulkOpen, setBulkOpen] = useState(false);

  const loadUsers = useCallback(
    async (pageOverride?: number) => {
      const targetPage = pageOverride ?? page;
      setIsLoading(true);
      try {
        const data = await fetchUsers({
          q: search,
          role: roleFilter,
          status: statusFilter,
          page: targetPage,
          page_size: pageSize,
        });
        setUsers(data.results);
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
    [page, pageSize, roleFilter, search, statusFilter, showError],
  );

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const handleSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setPage(1);
    void loadUsers();
  };

  const openCreate = () => {
    setFormMode("create");
    setSelectedUser(null);
    setFormOpen(true);
  };

  const openEdit = (user: AdminUser) => {
    setFormMode("edit");
    setSelectedUser(user);
    setFormOpen(true);
  };

  const handleSave = async (payload: UserFormPayload) => {
    if (formMode === "create") {
      await createUser(payload);
      showSuccess("Đã thêm tài khoản mới.");
      await loadUsers(1);
      return;
    }

    if (selectedUser) {
      await updateUser(selectedUser.id, payload);
      showSuccess("Đã cập nhật tài khoản.");
      await loadUsers();
    }
  };

  const handleDelete = async (user: AdminUser) => {
    const confirmed = await confirm({
      title: "Xóa tài khoản",
      message: `Bạn có chắc muốn xóa tài khoản "${user.full_name}" (${user.user_code})?\nHành động này không thể hoàn tác.`,
      confirmLabel: "Xóa",
    });
    if (!confirmed) return;

    try {
      await deleteUser(user.id);
      showSuccess("Đã xóa tài khoản.");
      await loadUsers();
    } catch (err) {
      showError(err instanceof Error ? err.message : "Không thể xóa tài khoản.");
    }
  };

  const handleBulkImport = async (accounts: UserFormPayload[], importRole: AccountImportRole) => {
    const result = await bulkCreateUsers(accounts, importRole);
    if (result.created_count === 0) {
      const detail = result.errors[0]?.detail ?? "Import thất bại.";
      throw new Error(detail);
    }
    if (result.error_count > 0) {
      showSuccess(
        `Import thành công ${result.created_count}/${accounts.length} tài khoản. ${result.error_count} dòng lỗi.`,
      );
    } else {
      showSuccess(`Đã import ${result.created_count} tài khoản.`);
    }
    await loadUsers(1);
  };

  const start = count === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, count);

  return (
    <>
      <header className="mb-xl">
        <h2 className="font-headline-lg text-headline-lg font-bold text-primary mb-xs">
          Tài khoản
        </h2>
        <p className="text-on-surface-variant font-body-md max-w-3xl">
          Quản lý tài khoản giảng viên và sinh viên.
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
              placeholder="Tìm kiếm theo mã số, họ tên, email..."
              value={search}
            />
          </div>
          <Select
            variant="filter"
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
            value={roleFilter}
          >
            <option value="all">Tất cả vai trò</option>
            <option value="admin">Quản trị viên</option>
            <option value="lecturer">Giảng viên</option>
            <option value="student">Sinh viên</option>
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
            <option value="active">Đang hoạt động</option>
            <option value="locked">Bị khóa</option>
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
            onClick={openCreate}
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
            Nhập danh sách bằng file CSV
          </Button>
        </div>
      </section>

      <div className="bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant/50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse table-striped min-w-[1100px]">
            <thead>
              <tr className="bg-surface-container-low text-primary font-bold border-b border-outline-variant">
                <th className="px-md py-md font-label-md">STT</th>
                <th className="px-md py-md font-label-md">Mã số (SV/GV)</th>
                <th className="px-md py-md font-label-md">Họ và Tên</th>
                <th className="px-md py-md font-label-md">Email trường cấp</th>
                <th className="px-md py-md font-label-md">Vai trò</th>
                <th className="px-md py-md font-label-md">Chương trình đào tạo (CTĐT)</th>
                <th className="px-md py-md font-label-md">Ngày tạo</th>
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
              ) : users.length === 0 ? (
                <tr>
                  <td className="px-md py-xl text-center" colSpan={9}>
                    {EMPTY_LIST.account}
                  </td>
                </tr>
              ) : (
                users.map((user, index) => (
                  <tr
                    className="hover:bg-surface-container-high transition-colors"
                    key={user.id}
                  >
                    <td className="px-md py-md">
                      {String(start + index).padStart(2, "0")}
                    </td>
                    <td className="px-md py-md font-semibold text-primary">
                      {user.user_code}
                    </td>
                    <td className="px-md py-md font-semibold text-on-surface">
                      {user.full_name}
                    </td>
                    <td className="px-md py-md">{user.email}</td>
                    <td className="px-md py-md">
                      <span
                        className={`px-sm py-xs rounded-full text-[12px] font-bold ${roleBadgeClass(user.role)}`}
                      >
                        {user.role_label}
                      </span>
                    </td>
                    <td className="px-md py-md max-w-[220px]">
                      <span
                        className={
                          user.role === "student" && !user.profile?.curriculum_name
                            ? "italic text-on-surface-variant"
                            : "text-on-surface"
                        }
                        title={curriculumLabel(user)}
                      >
                        {curriculumLabel(user)}
                      </span>
                    </td>
                    <td className="px-md py-md">{formatDate(user.created_at)}</td>
                    <td className="px-md py-md">
                      <span
                        className={`inline-flex items-center gap-xs px-sm py-xs rounded-full text-[12px] font-bold ${
                          user.status === "active"
                            ? "bg-tertiary-container/10 text-on-tertiary-container"
                            : "bg-error-container text-on-error-container"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            user.status === "active" ? "bg-on-tertiary-container" : "bg-error"
                          }`}
                        />
                        {user.status_label}
                      </span>
                    </td>
                    <td className="px-md py-md text-center">
                      <div className="flex items-center justify-center gap-sm">
                        <button
                          className="text-secondary hover:scale-110 transition-transform"
                          onClick={() => openEdit(user)}
                          title="Chỉnh sửa"
                          type="button"
                        >
                          <span className="material-symbols-outlined">edit</span>
                        </button>
                        <button
                          className="text-error hover:scale-110 transition-transform"
                          onClick={() => void handleDelete(user)}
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
            Hiển thị {start} - {end} trong tổng số {count} tài khoản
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

      <AccountFormModal
        mode={formMode}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSave}
        open={formOpen}
        user={selectedUser}
      />

      <BulkImportModal
        onClose={() => setBulkOpen(false)}
        onImport={handleBulkImport}
        open={bulkOpen}
      />

      <ConfirmDialog {...dialogProps} />
      <ToastStack onDismiss={dismiss} toasts={toasts} />
    </>
  );
}
