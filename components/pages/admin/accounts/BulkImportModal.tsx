"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/Button";
import {
  downloadAccountTemplate,
  fetchAccountTemplate,
  validateAndParseAccountsCsv,
  type AccountImportRole,
} from "@/lib/api/csvAccounts";
import type { UserFormPayload } from "@/lib/api/users.types";

interface BulkImportModalProps {
  open: boolean;
  onClose: () => void;
  onImport: (accounts: UserFormPayload[], importRole: AccountImportRole) => Promise<void>;
}

export function BulkImportModal({ open, onClose, onImport }: BulkImportModalProps) {
  const [role, setRole] = useState<AccountImportRole>("student");
  const [fileName, setFileName] = useState<string | null>(null);
  const [rawFileContent, setRawFileContent] = useState<string>("");
  const [parsedAccounts, setParsedAccounts] = useState<UserFormPayload[]>([]);
  const [templatePreview, setTemplatePreview] = useState<string>("");
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mounted, setMounted] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const suppressBackdropClose = useRef(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const runValidation = (text: string, importRole: AccountImportRole) => {
    const result = validateAndParseAccountsCsv(text, importRole);
    setParsedAccounts(result.accounts);
    setValidationErrors(result.errors);
    return result;
  };

  useEffect(() => {
    if (!open) return;

    setRole("student");
    setFileName(null);
    setRawFileContent("");
    setParsedAccounts([]);
    setValidationErrors([]);
    setError(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    void fetchAccountTemplate("student")
      .then(setTemplatePreview)
      .catch(() => setTemplatePreview(""));
  }, [open]);

  const handleRoleChange = async (nextRole: AccountImportRole) => {
    setRole(nextRole);
    setError(null);

    if (rawFileContent) {
      runValidation(rawFileContent, nextRole);
    } else {
      setParsedAccounts([]);
      setValidationErrors([]);
    }

    try {
      const template = await fetchAccountTemplate(nextRole);
      setTemplatePreview(template);
    } catch {
      setTemplatePreview("");
    }
  };

  const applyFileContent = (name: string, text: string, importRole: AccountImportRole) => {
    setFileName(name);
    setRawFileContent(text);
    setError(null);
    runValidation(text, importRole);
  };

  const openFilePicker = () => {
    suppressBackdropClose.current = true;
    fileInputRef.current?.click();
    window.setTimeout(() => {
      suppressBackdropClose.current = false;
    }, 800);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) {
      suppressBackdropClose.current = false;
      return;
    }

    if (!file.name.toLowerCase().endsWith(".csv")) {
      setError("Chỉ chấp nhận file .csv.");
      suppressBackdropClose.current = false;
      return;
    }

    void file
      .text()
      .then((text) => {
        applyFileContent(file.name, text, role);
      })
      .catch(() => {
        setError("Không thể đọc file CSV. Vui lòng thử lại.");
      })
      .finally(() => {
        window.setTimeout(() => {
          suppressBackdropClose.current = false;
        }, 300);
      });
  };

  const handleBackdropClose = () => {
    if (suppressBackdropClose.current) return;
    onClose();
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      if (!rawFileContent.trim()) {
        throw new Error("Vui lòng chọn file CSV để import.");
      }

      const result = runValidation(rawFileContent, role);
      if (result.errors.length > 0) {
        throw new Error(result.errors.join("\n"));
      }

      await onImport(result.accounts, role);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Import thất bại.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const isValidFile = parsedAccounts.length > 0 && validationErrors.length === 0;

  if (!open || !mounted) return null;

  const modal = (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-md sm:p-lg">
      <button
        aria-label="Đóng"
        className="absolute inset-0 z-0 bg-black/40"
        onClick={handleBackdropClose}
        type="button"
      />
      <div
        className="relative z-10 w-[min(760px,calc(100vw-2rem))] bg-surface-container-lowest rounded-xl shadow-xl border border-outline-variant p-xl max-h-[90vh] overflow-y-auto"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <h3 className="font-headline-md text-headline-md text-primary mb-md">
          Nhập danh sách tài khoản (CSV)
        </h3>
        <p className="text-body-sm text-on-surface-variant mb-md">
          Template theo chuẩn{" "}
          <code className="text-primary">lms/import-templates/</code>
          {" — "}
          file phải khớp đúng cột của template đã chọn.
        </p>

        {error && (
          <div className="mb-md rounded-lg border border-error/30 bg-error-container/20 px-md py-sm text-body-sm text-error whitespace-pre-wrap">
            {error}
          </div>
        )}

        {validationErrors.length > 0 && (
          <div className="mb-md rounded-lg border border-error/30 bg-error-container/20 px-md py-sm text-body-sm text-error whitespace-pre-wrap">
            {validationErrors.join("\n")}
          </div>
        )}

        <form className="space-y-md" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
            <div className="space-y-xs">
              <label className="font-label-md text-label-md text-on-surface-variant">
                Loại tài khoản
              </label>
              <select
                className="w-full px-md py-sm border border-outline-variant rounded-lg bg-surface-bright text-body-sm focus:ring-1 focus:ring-primary outline-none"
                onChange={(e) => void handleRoleChange(e.target.value as AccountImportRole)}
                value={role}
              >
                <option value="student">Sinh viên</option>
                <option value="lecturer">Giảng viên</option>
              </select>
            </div>

            <div className="flex items-end">
              <Button
                className="w-full flex items-center justify-center gap-xs px-lg py-sm rounded-lg border border-outline-variant bg-surface-container-low hover:bg-surface-container-high text-body-sm"
                onClick={() => downloadAccountTemplate(role)}
                type="button"
              >
                <span className="material-symbols-outlined text-[18px]">download</span>
                Tải template ({role === "student" ? "student_accounts.csv" : "lecturer_accounts.csv"})
              </Button>
            </div>
          </div>

          <input
            accept=".csv,text/csv,application/vnd.ms-excel"
            className="sr-only"
            onChange={handleFileChange}
            ref={fileInputRef}
            type="file"
          />

          <button
            className="w-full rounded-lg border border-dashed border-outline-variant bg-surface-container-low p-lg hover:bg-surface-container-high transition-colors"
            onClick={openFilePicker}
            type="button"
          >
            <span className="flex flex-col items-center gap-sm">
              <span className="material-symbols-outlined text-[32px] text-primary">
                upload_file
              </span>
              <span className="font-label-md text-label-md text-on-surface">
                Chọn file CSV để upload
              </span>
              <span className="text-body-sm text-on-surface-variant">
                {fileName ?? "Chưa chọn file"}
              </span>
            </span>
          </button>

          {isValidFile && (
            <p className="text-body-sm text-on-surface-variant">
              Phát hiện <strong>{parsedAccounts.length}</strong> tài khoản hợp lệ trong file.
            </p>
          )}

          <details className="rounded-lg border border-outline-variant/60 p-md">
            <summary className="cursor-pointer font-label-md text-label-md text-on-surface-variant">
              Xem cấu trúc template
            </summary>
            <pre className="mt-sm overflow-x-auto text-body-sm text-on-surface-variant whitespace-pre-wrap">
              {templatePreview || "Đang tải template..."}
            </pre>
          </details>

          <div className="flex justify-end gap-sm pt-md border-t border-outline-variant">
            <Button
              className="px-lg py-sm rounded-lg border border-outline-variant"
              onClick={onClose}
              type="button"
            >
              Hủy
            </Button>
            <Button
              className="px-lg py-sm rounded-lg bg-primary text-on-primary font-bold disabled:opacity-60"
              disabled={isSubmitting || !isValidFile}
              type="submit"
            >
              {isSubmitting ? "Đang import..." : "Import danh sách"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );

  return createPortal(modal, document.body);
}
