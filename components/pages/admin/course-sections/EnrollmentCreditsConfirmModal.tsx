"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { EMPTY_LIST } from "@/lib/uiCopy";
import {
  bulkConfirmEnrollmentCredits,
  confirmEnrollmentCredits,
  fetchAdminSectionEnrollmentsCompletion,
  revokeEnrollmentCredits,
  type AdminEnrollmentCompletionListResponse,
  type AdminEnrollmentCompletionRow,
  type CreditsFilter,
} from "@/lib/api/adminEnrollmentCompletion";
import type { CourseSection } from "@/lib/api/courseSections.types";

const CHECKBOX_CLASS =
  "h-5 w-5 shrink-0 cursor-pointer rounded border-outline-variant text-primary accent-primary focus:ring-2 focus:ring-primary/30 disabled:cursor-not-allowed disabled:opacity-40";

interface EnrollmentCreditsConfirmModalProps {
  open: boolean;
  section: CourseSection | null;
  onClose: () => void;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
}

export function EnrollmentCreditsConfirmModal({
  open,
  section,
  onClose,
  onSuccess,
  onError,
}: EnrollmentCreditsConfirmModalProps) {
  const [mounted, setMounted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [search, setSearch] = useState("");
  const [creditsFilter, setCreditsFilter] = useState<CreditsFilter>("all");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<AdminEnrollmentCompletionListResponse | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [listVersion, setListVersion] = useState(0);
  const headerCheckboxRef = useRef<HTMLInputElement>(null);

  const eligibleOnPage = useMemo(
    () => data?.results.filter((row) => row.can_confirm) ?? [],
    [data],
  );

  const selectedEligibleOnPageCount = useMemo(
    () => eligibleOnPage.filter((row) => selectedIds.has(row.id)).length,
    [eligibleOnPage, selectedIds],
  );

  const allEligibleOnPageSelected =
    eligibleOnPage.length > 0 && selectedEligibleOnPageCount === eligibleOnPage.length;

  const someEligibleOnPageSelected =
    selectedEligibleOnPageCount > 0 && selectedEligibleOnPageCount < eligibleOnPage.length;

  useEffect(() => {
    setMounted(true);
  }, []);

  const loadData = useCallback(async () => {
    if (!section) return;
    setIsLoading(true);
    try {
      const response = await fetchAdminSectionEnrollmentsCompletion(section.id, {
        q: search,
        credits_filter: creditsFilter,
        page,
        page_size: 10,
      });
      setData(response);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Không thể tải danh sách sinh viên.");
    } finally {
      setIsLoading(false);
    }
  }, [creditsFilter, onError, page, search, section]);

  useEffect(() => {
    if (!open || !section) return;
    void loadData();
  }, [creditsFilter, listVersion, loadData, open, page, section]);

  useEffect(() => {
    const node = headerCheckboxRef.current;
    if (!node) return;
    node.indeterminate = someEligibleOnPageSelected;
  }, [someEligibleOnPageSelected, data, page]);

  useEffect(() => {
    if (!open) {
      setSearch("");
      setCreditsFilter("all");
      setPage(1);
      setData(null);
      setSelectedIds(new Set());
      setListVersion(0);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    setSelectedIds(new Set());
  }, [creditsFilter, listVersion, open, section?.id]);

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAllEligible = () => {
    if (eligibleOnPage.length === 0) return;

    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allEligibleOnPageSelected) {
        for (const row of eligibleOnPage) {
          next.delete(row.id);
        }
      } else {
        for (const row of eligibleOnPage) {
          next.add(row.id);
        }
      }
      return next;
    });
  };

  const pruneSelection = (ids: number[]) => {
    if (ids.length === 0) return;
    setSelectedIds((prev) => {
      const next = new Set(prev);
      for (const id of ids) {
        next.delete(id);
      }
      return next;
    });
  };

  const handleConfirmOne = async (row: AdminEnrollmentCompletionRow) => {
    if (!section) return;
    setIsSubmitting(true);
    try {
      await confirmEnrollmentCredits(section.id, row.id);
      onSuccess(`Đã xác nhận tín chỉ cho ${row.student_name}.`);
      pruneSelection([row.id]);
      await loadData();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Không thể xác nhận tín chỉ.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRevoke = async (row: AdminEnrollmentCompletionRow) => {
    if (!section) return;
    setIsSubmitting(true);
    try {
      await revokeEnrollmentCredits(section.id, row.id);
      onSuccess(`Đã thu hồi xác nhận tín chỉ của ${row.student_name}.`);
      await loadData();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Không thể thu hồi xác nhận.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBulkConfirm = async () => {
    if (!section || selectedIds.size === 0) return;
    setIsSubmitting(true);
    try {
      const result = await bulkConfirmEnrollmentCredits(section.id, Array.from(selectedIds));
      if (result.confirmed_count === 0 && result.error_count > 0) {
        onError(result.errors[0]?.detail ?? "Không thể xác nhận hàng loạt.");
      } else {
        onSuccess(
          `Đã xác nhận ${result.confirmed_count} sinh viên` +
            (result.skipped_count > 0 ? `, bỏ qua ${result.skipped_count} đã xác nhận trước đó` : "") +
            (result.error_count > 0 ? `, ${result.error_count} lỗi` : "") +
            ".",
        );
        pruneSelection(result.confirmed_ids);
        await loadData();
      }
    } catch (err) {
      onError(err instanceof Error ? err.message : "Không thể xác nhận hàng loạt.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!mounted || !open || !section) return null;

  return createPortal(
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-md">
      <button
        aria-label="Đóng"
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
        type="button"
      />
      <div className="relative z-10 flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest shadow-xl">
        <header className="border-b border-outline-variant px-lg py-md">
          <div className="flex items-start justify-between gap-md">
            <div>
              <h3 className="font-headline-md text-headline-md font-bold text-primary">
                Xác nhận hoàn thành & tín chỉ
              </h3>
              <p className="mt-xs text-body-sm text-on-surface-variant">
                Lớp <strong>{section.code}</strong> — {section.subject_name} ({section.subject_code}) ·{" "}
                {data?.section.credits ?? "—"} TC · {section.semester_name}
              </p>
              {data && (
                <p className="mt-xs text-body-sm text-on-surface-variant">
                  Đã xác nhận: {data.summary.confirmed_count}/{data.summary.total} · Chờ xác nhận (đã đạt):{" "}
                  {data.summary.pending_count}
                </p>
              )}
            </div>
            <button
              className="rounded-lg p-xs text-on-surface-variant hover:bg-surface-container-high"
              onClick={onClose}
              type="button"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>
        </header>

        <div className="flex flex-wrap items-center gap-md border-b border-outline-variant px-lg py-md">
          <form
            className="flex flex-1 flex-wrap items-center gap-sm"
            onSubmit={(event) => {
              event.preventDefault();
              setPage(1);
              setListVersion((value) => value + 1);
            }}
          >
            <Input
              className="min-w-[200px] flex-1"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Tìm MSSV, họ tên..."
              value={search}
            />
            <Select
              onChange={(event) => {
                setCreditsFilter(event.target.value as CreditsFilter);
                setPage(1);
              }}
              value={creditsFilter}
            >
              <option value="all">Tất cả</option>
              <option value="pending">Chờ xác nhận (đã đạt)</option>
              <option value="confirmed">Đã xác nhận TC</option>
              <option value="not_eligible">Chưa đủ điều kiện</option>
            </Select>
            <Button className="px-md py-sm text-body-sm" type="submit">
              Lọc
            </Button>
          </form>
          <Button
            className="px-md py-sm text-body-sm"
            disabled={selectedIds.size === 0 || isSubmitting || isLoading}
            onClick={() => void handleBulkConfirm()}
            type="button"
          >
            Xác nhận đã chọn ({selectedIds.size})
          </Button>
        </div>

        <div className="flex-1 overflow-auto px-lg py-md">
          {isLoading ? (
            <p className="py-xl text-center text-body-sm text-on-surface-variant">Đang tải...</p>
          ) : !data || data.results.length === 0 ? (
            <p className="py-xl text-center text-body-sm text-on-surface-variant">
              {EMPTY_LIST.student}
            </p>
          ) : (
            <table className="w-full min-w-[760px] border-collapse text-left text-body-sm">
              <thead>
                <tr className="border-b border-outline-variant text-primary">
                  <th className="px-sm py-sm">
                    <input
                      ref={headerCheckboxRef}
                      aria-label="Chọn tất cả sinh viên có thể xác nhận trên trang này"
                      checked={allEligibleOnPageSelected}
                      className={CHECKBOX_CLASS}
                      disabled={eligibleOnPage.length === 0 || isLoading || isSubmitting}
                      onChange={toggleSelectAllEligible}
                      type="checkbox"
                    />
                  </th>
                  <th className="px-sm py-sm">MSSV</th>
                  <th className="px-sm py-sm">Họ tên</th>
                  <th className="px-sm py-sm text-center">Điểm TK</th>
                  <th className="px-sm py-sm">Kết quả</th>
                  <th className="px-sm py-sm">Tín chỉ</th>
                  <th className="px-sm py-sm text-center">Hành động</th>
                </tr>
              </thead>
              <tbody>
                {data.results.map((row) => (
                  <tr className="border-b border-outline-variant/50 hover:bg-surface-container-high" key={row.id}>
                    <td className="px-sm py-sm">
                      <label className="inline-flex items-center">
                        <input
                          aria-label={`Chọn ${row.student_name}`}
                          checked={selectedIds.has(row.id)}
                          className={CHECKBOX_CLASS}
                          disabled={!row.can_confirm || isLoading || isSubmitting}
                          onChange={() => toggleSelect(row.id)}
                          type="checkbox"
                        />
                      </label>
                    </td>
                    <td className="px-sm py-sm font-medium text-primary">{row.student_code}</td>
                    <td className="px-sm py-sm">{row.student_name}</td>
                    <td className="px-sm py-sm text-center">{row.final_grade ?? "—"}</td>
                    <td className="px-sm py-sm">
                      <span
                        className={`rounded-full px-sm py-xs text-[12px] font-bold ${
                          row.pass_status === "pass"
                            ? "bg-tertiary-container/20 text-on-tertiary-container"
                            : row.pass_status === "fail"
                              ? "bg-error-container/20 text-error"
                              : "bg-surface-container-highest text-on-surface-variant"
                        }`}
                      >
                        {row.pass_status_label}
                      </span>
                    </td>
                    <td className="px-sm py-sm">
                      {row.credits_confirmed ? (
                        <span className="text-on-tertiary-container font-semibold">
                          Đã tính {row.credits} TC
                        </span>
                      ) : (
                        <span className="text-on-surface-variant">Chưa tính</span>
                      )}
                    </td>
                    <td className="px-sm py-sm text-center">
                      {row.can_confirm && (
                        <button
                          className="mr-sm text-secondary hover:underline disabled:opacity-50"
                          disabled={isSubmitting}
                          onClick={() => void handleConfirmOne(row)}
                          type="button"
                        >
                          Xác nhận
                        </button>
                      )}
                      {row.can_revoke && (
                        <button
                          className="text-error hover:underline disabled:opacity-50"
                          disabled={isSubmitting}
                          onClick={() => void handleRevoke(row)}
                          type="button"
                        >
                          Thu hồi
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {data && data.total_pages > 1 && (
          <footer className="flex items-center justify-between border-t border-outline-variant px-lg py-md">
            <span className="text-body-sm text-on-surface-variant">
              Trang {data.page}/{data.total_pages}
            </span>
            <div className="flex gap-xs">
              <Button
                className="px-sm py-xs text-body-sm"
                disabled={page <= 1 || isLoading}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                type="button"
              >
                Trước
              </Button>
              <Button
                className="px-sm py-xs text-body-sm"
                disabled={page >= data.total_pages || isLoading}
                onClick={() => setPage((p) => p + 1)}
                type="button"
              >
                Sau
              </Button>
            </div>
          </footer>
        )}
      </div>
    </div>,
    document.body,
  );
}
