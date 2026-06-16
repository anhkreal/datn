"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/Button";
import {
  downloadEnrollmentTemplate,
  fetchEnrollmentTemplate,
  validateAndParseEnrollmentsCsv,
} from "@/lib/api/csvEnrollments";
import type { EnrollmentFormPayload } from "@/lib/api/enrollments.types";

interface EnrollmentBulkImportModalProps {
  open: boolean;
  onClose: () => void;
  onImport: (enrollments: EnrollmentFormPayload[]) => Promise<void>;
}

export function EnrollmentBulkImportModal({
  open,
  onClose,
  onImport,
}: EnrollmentBulkImportModalProps) {
  const [fileName, setFileName] = useState<string | null>(null);
  const [rawFileContent, setRawFileContent] = useState<string>("");
  const [parsedEnrollments, setParsedEnrollments] = useState<EnrollmentFormPayload[]>([]);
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

  useEffect(() => {
    if (!open) return;

    setFileName(null);
    setRawFileContent("");
    setParsedEnrollments([]);
    setValidationErrors([]);
    setError(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    void fetchEnrollmentTemplate()
      .then(setTemplatePreview)
      .catch(() => setTemplatePreview(""));
  }, [open]);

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
        setFileName(file.name);
        setRawFileContent(text);
        setError(null);
        const result = validateAndParseEnrollmentsCsv(text);
        setParsedEnrollments(result.enrollments);
        setValidationErrors(result.errors);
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

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      if (!rawFileContent.trim()) {
        throw new Error("Vui lòng chọn file CSV để import.");
      }

      const result = validateAndParseEnrollmentsCsv(rawFileContent);
      setParsedEnrollments(result.enrollments);
      setValidationErrors(result.errors);

      if (result.errors.length > 0) {
        throw new Error(result.errors.join("\n"));
      }

      await onImport(result.enrollments);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Import thất bại.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!open || !mounted) return null;

  const isValidFile = parsedEnrollments.length > 0 && validationErrors.length === 0;

  return createPortal(
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-md sm:p-lg">
      <button
        aria-label="Đóng"
        className="absolute inset-0 z-0 bg-black/40"
        onClick={() => {
          if (suppressBackdropClose.current) return;
          onClose();
        }}
        type="button"
      />
      <div
        className="relative z-10 w-[min(760px,calc(100vw-2rem))] bg-surface-container-lowest rounded-xl shadow-xl border border-outline-variant p-xl max-h-[90vh] overflow-y-auto"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <h3 className="font-headline-md text-headline-md text-primary mb-md">
          Thêm sinh viên vào lớp học phần (CSV)
        </h3>
        <p className="text-body-sm text-on-surface-variant mb-md">
          Template: <code className="text-primary">lms/import-templates/enrollments.csv</code>
        </p>
        <p className="text-body-sm text-on-surface-variant mb-md">
          Cần import trước: tài khoản sinh viên và lớp học phần.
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
          <Button
            className="w-full flex items-center justify-center gap-xs px-lg py-sm rounded-lg border border-outline-variant bg-surface-container-low hover:bg-surface-container-high text-body-sm"
            onClick={() => downloadEnrollmentTemplate()}
            type="button"
          >
            <span className="material-symbols-outlined text-[18px]">download</span>
            Tải template enrollments.csv
          </Button>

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
              <span className="material-symbols-outlined text-[32px] text-primary">upload_file</span>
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
              Phát hiện <strong>{parsedEnrollments.length}</strong> đăng ký hợp lệ trong file.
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
    </div>,
    document.body,
  );
}
