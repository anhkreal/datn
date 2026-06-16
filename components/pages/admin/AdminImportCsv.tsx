"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { ToastStack } from "@/components/ui/ToastStack";
import { useToast } from "@/hooks/useToast";
import { fetchSemesters } from "@/lib/api/courseSections";
import type { Semester } from "@/lib/api/courseSections.types";
import {
  MAX_IMPORT_FILE_BYTES,
  createImportJob,
  fetchImportJobs,
  fetchImportTypes,
  getImportTemplateUrl,
  pollImportJobUntilDone,
} from "@/lib/api/importJobs";
import type {
  ImportDataType,
  ImportJob,
  ImportJobStatus,
  ImportTypeOption,
} from "@/lib/api/importJobs.types";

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

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function statusLabel(status: ImportJobStatus): string {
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

function StatusBadge({ status }: { status: ImportJobStatus }) {
  if (status === "success") {
    return (
      <span className="flex items-center gap-xs text-green-600 font-bold text-[13px]">
        <span
          className="material-symbols-outlined text-[16px]"
          style={{ fontVariationSettings: "'FILL' 1" }}
        >
          check_circle
        </span>
        Thành công
      </span>
    );
  }
  if (status === "failed") {
    return (
      <span className="flex items-center gap-xs text-error font-bold text-[13px]">
        <span
          className="material-symbols-outlined text-[16px]"
          style={{ fontVariationSettings: "'FILL' 1" }}
        >
          error
        </span>
        Thất bại
      </span>
    );
  }
  return (
    <span className="flex items-center gap-xs text-on-surface-variant font-bold text-[13px]">
      <span className="material-symbols-outlined text-[16px]">hourglass_top</span>
      {statusLabel(status)}
    </span>
  );
}

export function AdminImportCsvContent() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toasts, showSuccess, showError, dismiss } = useToast();

  const [importTypes, setImportTypes] = useState<ImportTypeOption[]>([]);
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [jobs, setJobs] = useState<ImportJob[]>([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [pageSize] = useState(10);
  const [isLoadingJobs, setIsLoadingJobs] = useState(true);
  const [isImporting, setIsImporting] = useState(false);
  const [importProgress, setImportProgress] = useState<{ percent: number; message: string } | null>(
    null,
  );
  const [isDragging, setIsDragging] = useState(false);

  const [dataType, setDataType] = useState<ImportDataType | "">("");
  const [semesterCode, setSemesterCode] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const selectedType = useMemo(
    () => importTypes.find((item) => item.value === dataType) ?? null,
    [dataType, importTypes],
  );

  const requiresSemester = selectedType?.requires_semester ?? false;

  useEffect(() => {
    void fetchImportTypes()
      .then((types) => {
        setImportTypes(types);
        if (types.length > 0) {
          setDataType(types[0].value);
        }
      })
      .catch(() => setImportTypes([]));

    void fetchSemesters()
      .then(setSemesters)
      .catch(() => setSemesters([]));
  }, []);

  useEffect(() => {
    if (semesters.length === 0) return;
    const current = semesters.find((item) => item.is_current) ?? semesters[0];
    setSemesterCode(current.code);
  }, [semesters]);

  const loadJobs = useCallback(
    async (pageOverride?: number) => {
      const targetPage = pageOverride ?? page;
      setIsLoadingJobs(true);
      try {
        const data = await fetchImportJobs({ page: targetPage, page_size: pageSize });
        setJobs(data.results);
        setCount(data.count);
        setTotalPages(data.total_pages);
        if (pageOverride !== undefined) setPage(pageOverride);
      } catch (err) {
        showError(err instanceof Error ? err.message : "Không thể tải lịch sử import.");
      } finally {
        setIsLoadingJobs(false);
      }
    },
    [page, pageSize, showError],
  );

  useEffect(() => {
    void loadJobs();
  }, [loadJobs]);

  const validateAndSetFile = (file: File | null) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".csv")) {
      showError("Chỉ chấp nhận file .csv.");
      return;
    }
    if (file.size > MAX_IMPORT_FILE_BYTES) {
      showError("File vượt quá dung lượng tối đa 10MB.");
      return;
    }
    setSelectedFile(file);
  };

  const handleFileInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    validateAndSetFile(event.target.files?.[0] ?? null);
    event.target.value = "";
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    validateAndSetFile(event.dataTransfer.files?.[0] ?? null);
  };

  const handleCancel = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const canImport =
    Boolean(selectedFile && dataType) && (!requiresSemester || Boolean(semesterCode));

  const handleImport = async () => {
    if (!selectedFile || !dataType) return;
    if (requiresSemester && !semesterCode) {
      showError("Vui lòng chọn học kỳ áp dụng.");
      return;
    }

    setIsImporting(true);
    setImportProgress({ percent: 0, message: "Đang gửi file..." });
    try {
      const queued = await createImportJob({
        file: selectedFile,
        data_type: dataType,
        semester_code: requiresSemester ? semesterCode : undefined,
      });

      const result = await pollImportJobUntilDone(queued.id, (job) => {
        setImportProgress({
          percent: job.progress_percent ?? 0,
          message: job.progress_message || "Đang xử lý...",
        });
      });

      if (result.status === "success") {
        const detail =
          result.error_rows > 0
            ? `Import xong: ${result.success_rows} thành công, ${result.error_rows} lỗi.`
            : `Import thành công ${result.success_rows} bản ghi.`;
        showSuccess(detail);
      } else {
        const firstError = result.error_log[0]?.detail ?? result.progress_message ?? "Import thất bại.";
        showError(firstError);
      }

      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      await loadJobs(1);
    } catch (err) {
      showError(err instanceof Error ? err.message : "Import thất bại.");
      await loadJobs(1);
    } finally {
      setIsImporting(false);
      setImportProgress(null);
    }
  };

  const templateUrl = selectedType
    ? getImportTemplateUrl(selectedType.template_filename)
    : null;

  const start = count === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, count);

  return (
    <div className="p-xl max-w-container-max mx-auto w-full flex-1">
      <ToastStack onDismiss={dismiss} toasts={toasts} />

      <section className="mb-xl">
        <h2 className="font-headline-lg text-headline-lg text-primary mb-xs">
          Nhập dữ liệu CSV
        </h2>
        <p className="font-body-md text-body-md text-on-surface-variant max-w-3xl">
          Import danh sách tài khoản, học phần hoặc lớp học phần từ file .csv.
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-lg mb-xl">
        <div className="lg:col-span-1 bg-surface-container-lowest p-lg rounded-xl shadow-sm border border-outline-variant/50 flex flex-col gap-lg">
          <div className="flex flex-col gap-xs">
            <label className="font-label-md text-label-md text-on-surface-variant">
              Chọn loại dữ liệu cần nhập
            </label>
            <select
              className="w-full border border-outline-variant rounded-lg focus:ring-primary focus:border-primary font-body-sm px-sm py-base bg-surface-container-lowest"
              onChange={(event) => setDataType(event.target.value as ImportDataType)}
              value={dataType}
            >
              {importTypes.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-xs">
            <label className="font-label-md text-label-md text-on-surface-variant">
              Chọn Học kỳ áp dụng
            </label>
            <select
              className="w-full border border-outline-variant rounded-lg focus:ring-primary focus:border-primary font-body-sm px-sm py-base bg-surface-container-lowest disabled:opacity-50"
              disabled={!requiresSemester}
              onChange={(event) => setSemesterCode(event.target.value)}
              value={semesterCode}
            >
              {requiresSemester ? (
                semesters.map((semester) => (
                  <option key={semester.id} value={semester.code}>
                    {semester.name} ({semester.code})
                  </option>
                ))
              ) : (
                <option value="">Không áp dụng</option>
              )}
            </select>
            {!requiresSemester && (
              <p className="text-body-sm text-on-surface-variant">
                Loại import này không yêu cầu chọn học kỳ.
              </p>
            )}
          </div>
        </div>

        <div
          className={`lg:col-span-2 bg-primary/5 border-2 border-dashed rounded-xl p-xl flex flex-col items-center justify-center text-center transition-colors cursor-pointer ${
            isDragging ? "border-secondary bg-primary/10" : "border-primary hover:bg-primary/10"
          }`}
          onDragLeave={() => setIsDragging(false)}
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          role="button"
          tabIndex={0}
        >
          <span className="material-symbols-outlined text-[48px] text-primary mb-md">cloud_upload</span>
          <p className="font-headline-sm text-headline-sm text-primary hanken mb-xs">
            Kéo và thả file CSV của bạn vào đây
          </p>
          <p className="font-body-sm text-body-sm text-on-surface-variant mb-md">
            Hoặc{" "}
            <span className="text-primary font-bold underline">Click để chọn file</span> từ máy
            tính
          </p>
          {selectedFile ? (
            <p className="font-body-sm text-body-sm text-on-surface mb-md">
              Đã chọn:{" "}
              <span className="font-semibold text-primary">{selectedFile.name}</span> (
              {formatFileSize(selectedFile.size)})
            </p>
          ) : null}
          <div className="flex flex-wrap items-center justify-center gap-xl">
            <span className="font-label-md text-label-md text-on-surface-variant opacity-60">
              Dung lượng tối đa 10MB
            </span>
            {templateUrl ? (
              <a
                className="flex items-center gap-xs font-label-md text-label-md text-secondary hover:underline"
                download={selectedType?.template_filename}
                href={templateUrl}
                onClick={(event) => event.stopPropagation()}
              >
                <span className="material-symbols-outlined text-[18px]">download</span>
                Tải xuống file CSV mẫu ({selectedType?.template_filename})
              </a>
            ) : null}
          </div>
          <input
            accept=".csv"
            className="hidden"
            onChange={handleFileInputChange}
            ref={fileInputRef}
            type="file"
          />
        </div>
      </div>

      <section className="bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant/50 overflow-hidden mb-xl">
        <div className="px-lg py-md border-b border-outline-variant/50 bg-surface-container-low flex justify-between items-center">
          <h3 className="font-headline-sm text-headline-sm hanken">Lịch sử nhập file</h3>
          <span className="text-[12px] bg-secondary-container text-on-secondary-container px-sm py-xs rounded-full font-bold">
            GẦN ĐÂY
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-lowest">
                <th className="px-lg py-md font-label-md text-label-md text-on-surface-variant border-b border-outline-variant/20 w-16">
                  STT
                </th>
                <th className="px-lg py-md font-label-md text-label-md text-on-surface-variant border-b border-outline-variant/20">
                  Tên file
                </th>
                <th className="px-lg py-md font-label-md text-label-md text-on-surface-variant border-b border-outline-variant/20">
                  Loại dữ liệu
                </th>
                <th className="px-lg py-md font-label-md text-label-md text-on-surface-variant border-b border-outline-variant/20">
                  Kích thước
                </th>
                <th className="px-lg py-md font-label-md text-label-md text-on-surface-variant border-b border-outline-variant/20">
                  Thời gian nạp
                </th>
                <th className="px-lg py-md font-label-md text-label-md text-on-surface-variant border-b border-outline-variant/20">
                  Trạng thái
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/10">
              {isLoadingJobs ? (
                <tr>
                  <td className="px-lg py-xl text-center text-on-surface-variant" colSpan={6}>
                    Đang tải lịch sử...
                  </td>
                </tr>
              ) : jobs.length === 0 ? (
                <tr>
                  <td className="px-lg py-xl text-center text-on-surface-variant" colSpan={6}>
                    Chưa có lịch sử import.
                  </td>
                </tr>
              ) : (
                jobs.map((job, index) => (
                  <tr className="hover:bg-surface-container-low transition-colors" key={job.id}>
                    <td className="px-lg py-md font-body-sm text-body-sm">
                      {String((page - 1) * pageSize + index + 1).padStart(2, "0")}
                    </td>
                    <td className="px-lg py-md font-body-sm text-body-sm font-medium">
                      {job.file_name}
                    </td>
                    <td className="px-lg py-md font-body-sm text-body-sm">
                      {job.data_type_label}
                      {job.semester_code ? ` (${job.semester_code})` : ""}
                    </td>
                    <td className="px-lg py-md font-body-sm text-body-sm">
                      {formatFileSize(job.file_size_bytes)}
                    </td>
                    <td className="px-lg py-md font-body-sm text-body-sm">
                      {formatDateTime(job.created_at)}
                    </td>
                    <td className="px-lg py-md">
                      <StatusBadge status={job.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <footer className="px-lg py-md border-t border-outline-variant/50 flex flex-col sm:flex-row items-center justify-between gap-md bg-surface-container-lowest">
          <span className="text-body-sm text-on-surface-variant">
            Hiển thị {start} - {end} trên tổng số {count} lần import
          </span>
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
      </section>

      {isImporting && importProgress ? (
        <div className="mb-xl rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-lg">
          <div className="mb-sm flex items-center justify-between text-body-sm">
            <span className="font-semibold text-primary">Đang import dữ liệu...</span>
            <span className="text-on-surface-variant">{importProgress.percent}%</span>
          </div>
          <div className="mb-xs h-2 overflow-hidden rounded-full bg-outline-variant/30">
            <div
              className="h-full bg-primary transition-all duration-300"
              style={{ width: `${importProgress.percent}%` }}
            />
          </div>
          <p className="text-body-sm text-on-surface-variant">{importProgress.message}</p>
        </div>
      ) : null}

      <div className="flex justify-end items-center gap-md py-lg">
        <Button
          className="px-xl py-base border border-outline-variant text-on-surface-variant font-label-md text-label-md rounded hover:bg-surface-container-high transition-colors active:scale-95"
          disabled={!selectedFile || isImporting}
          onClick={handleCancel}
          type="button"
        >
          Hủy bỏ
        </Button>
        <Button
          className={`px-xl py-base bg-primary text-white font-label-md text-label-md rounded shadow-md transition-all active:scale-95 ${
            !canImport || isImporting ? "opacity-50 cursor-not-allowed" : "hover:opacity-90"
          }`}
          disabled={!canImport || isImporting}
          onClick={() => void handleImport()}
          type="button"
        >
          {isImporting ? "Đang import..." : "Bắt đầu Import dữ liệu"}
        </Button>
      </div>
    </div>
  );
}
