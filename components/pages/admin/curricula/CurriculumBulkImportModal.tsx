"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  downloadCurriculaContentTemplate,
  fetchCurriculaContentTemplate,
  validateAndParseCurriculaContentCsv,
} from "@/lib/api/csvCurricula";
import { parseCurriculumFilename } from "@/lib/api/curricula";
import type {
  Curriculum,
  CurriculumMetadataPayload,
  CurriculumSubjectPayload,
} from "@/lib/api/curricula.types";

type ImportMode = "dut" | "subjects";

interface CurriculumBulkImportModalProps {
  open: boolean;
  curricula: Curriculum[];
  initialMode?: ImportMode;
  initialCurriculumId?: number | null;
  onClose: () => void;
  onImportDut: (payload: {
    metadata: CurriculumMetadataPayload;
    subjects: CurriculumSubjectPayload[];
  }) => Promise<void>;
  onImportSubjects: (payload: {
    curriculumId: number;
    subjects: CurriculumSubjectPayload[];
  }) => Promise<void>;
}

const EXAMPLE_DUT_FILENAME =
  "1 7520103 Cơ khí hàng không K2020 1017001 130 Tiếng Việt 8 9 2020 8 2024 K. Cơ khí.csv";

export function CurriculumBulkImportModal({
  open,
  curricula,
  initialMode = "dut",
  initialCurriculumId = null,
  onClose,
  onImportDut,
  onImportSubjects,
}: CurriculumBulkImportModalProps) {
  const [mode, setMode] = useState<ImportMode>("dut");
  const [selectedCurriculumId, setSelectedCurriculumId] = useState("");
  const [sourceFileName, setSourceFileName] = useState(EXAMPLE_DUT_FILENAME);
  const [contentFileName, setContentFileName] = useState<string | null>(null);
  const [rawFileContent, setRawFileContent] = useState("");
  const [parsedSubjects, setParsedSubjects] = useState<CurriculumSubjectPayload[]>([]);
  const [templatePreview, setTemplatePreview] = useState("");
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

    const defaultCurriculumId =
      initialCurriculumId != null
        ? String(initialCurriculumId)
        : curricula[0]
          ? String(curricula[0].id)
          : "";

    setMode(initialMode);
    setSelectedCurriculumId(defaultCurriculumId);
    setSourceFileName(EXAMPLE_DUT_FILENAME);
    setContentFileName(null);
    setRawFileContent("");
    setParsedSubjects([]);
    setValidationErrors([]);
    setError(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    void fetchCurriculaContentTemplate()
      .then(setTemplatePreview)
      .catch(() => setTemplatePreview(""));
  }, [curricula, initialCurriculumId, initialMode, open]);

  const openFilePicker = () => {
    suppressBackdropClose.current = true;
    fileInputRef.current?.click();
    window.setTimeout(() => {
      suppressBackdropClose.current = false;
    }, 800);
  };

  const parseUploadedFile = (file: File, text: string) => {
    setContentFileName(file.name);
    setRawFileContent(text);
    setError(null);

    if (mode === "dut") {
      setSourceFileName(file.name);
    }

    const result = validateAndParseCurriculaContentCsv(text);
    setParsedSubjects(result.subjects);
    setValidationErrors(result.errors);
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
      .then((text) => parseUploadedFile(file, text))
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
        throw new Error("Vui lòng chọn file CSV danh sách học phần.");
      }

      const result = validateAndParseCurriculaContentCsv(rawFileContent);
      setParsedSubjects(result.subjects);
      setValidationErrors(result.errors);

      if (result.errors.length > 0) {
        throw new Error(result.errors.join("\n"));
      }

      if (mode === "dut") {
        if (!sourceFileName.trim()) {
          throw new Error("Vui lòng nhập tên file CTĐT theo chuẩn DUT.");
        }
        const parsed = await parseCurriculumFilename(sourceFileName.trim());
        await onImportDut({
          metadata: {
            ...parsed.metadata,
            source_file_name: sourceFileName.trim(),
          },
          subjects: result.subjects,
        });
      } else {
        if (!selectedCurriculumId) {
          throw new Error("Vui lòng chọn chương trình đào tạo đích.");
        }
        await onImportSubjects({
          curriculumId: Number(selectedCurriculumId),
          subjects: result.subjects,
        });
      }

      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Import thất bại.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!open || !mounted) return null;

  const isValidFile = parsedSubjects.length > 0 && validationErrors.length === 0;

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
        className="relative z-10 w-[min(820px,calc(100vw-2rem))] bg-surface-container-lowest rounded-xl shadow-xl border border-outline-variant p-xl max-h-[90vh] overflow-y-auto"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <h3 className="font-headline-md text-headline-md text-primary mb-md">
          Nhập CSV chương trình đào tạo
        </h3>
        <p className="text-body-sm text-on-surface-variant mb-md">
          <strong>Chương trình đào tạo (CTĐT)</strong> là khung metadata (ngành, khóa, mã khung).
          <strong> Danh sách học phần</strong> là các dòng trong file CSV nội dung.
        </p>

        <div className="mb-lg flex flex-wrap gap-sm">
          <button
            className={`px-md py-sm rounded-lg text-body-sm font-semibold border transition-colors ${
              mode === "dut"
                ? "bg-primary text-on-primary border-primary"
                : "bg-surface-container-low border-outline-variant text-on-surface-variant"
            }`}
            onClick={() => {
              setMode("dut");
              setError(null);
              setValidationErrors([]);
            }}
            type="button"
          >
            Tạo CTĐT mới (file DUT)
          </button>
          <button
            className={`px-md py-sm rounded-lg text-body-sm font-semibold border transition-colors ${
              mode === "subjects"
                ? "bg-primary text-on-primary border-primary"
                : "bg-surface-container-low border-outline-variant text-on-surface-variant"
            }`}
            onClick={() => {
              setMode("subjects");
              setError(null);
              setValidationErrors([]);
            }}
            type="button"
          >
            Thêm học phần vào CTĐT có sẵn
          </button>
        </div>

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
          {mode === "dut" ? (
            <div className="rounded-lg border border-outline-variant/60 bg-surface-container-low p-md space-y-xs">
              <p className="font-label-md text-label-md text-on-surface">Bước 1 — Metadata CTĐT</p>
              <p className="text-body-sm text-on-surface-variant">
                Upload <strong>file DUT gốc</strong> (tên file chứa metadata) hoặc nhập tên file thủ
                công. Metadata không nằm trong nội dung CSV.
              </p>
              <label className="space-y-xs block pt-sm">
                <span className="font-label-md text-label-md text-on-surface-variant">
                  Tên file CTĐT (chuẩn DUT)
                </span>
                <Input
                  className="w-full px-md py-sm border border-outline-variant rounded-lg bg-surface-bright text-body-sm"
                  onChange={(e) => setSourceFileName(e.target.value)}
                  placeholder={EXAMPLE_DUT_FILENAME}
                  value={sourceFileName}
                />
              </label>
            </div>
          ) : (
            <label className="space-y-xs block">
              <span className="font-label-md text-label-md text-on-surface-variant">
                Chọn chương trình đào tạo đích
              </span>
              <select
                className="w-full px-md py-sm border border-outline-variant rounded-lg bg-surface-bright text-body-sm focus:ring-1 focus:ring-primary outline-none"
                onChange={(e) => setSelectedCurriculumId(e.target.value)}
                value={selectedCurriculumId}
              >
                {curricula.length === 0 ? (
                  <option value="">Chưa có CTĐT nào — hãy tạo CTĐT trước</option>
                ) : (
                  curricula.map((curriculum) => (
                    <option key={curriculum.id} value={curriculum.id}>
                      {curriculum.framework_code} — {curriculum.display_name} ({curriculum.subject_count}{" "}
                      HP)
                    </option>
                  ))
                )}
              </select>
            </label>
          )}

          <div className="rounded-lg border border-outline-variant/60 bg-surface-container-low p-md space-y-md">
            <div>
              <p className="font-label-md text-label-md text-on-surface">
                {mode === "dut" ? "Bước 2 — Danh sách học phần" : "Danh sách học phần"}
              </p>
              <p className="text-body-sm text-on-surface-variant">
                File CSV chứa các học phần trong khung CTĐT. Hỗ trợ template{" "}
                <code className="text-primary">curricula_content.csv</code> hoặc header tiếng Việt
                từ file DUT gốc.
              </p>
            </div>

            <Button
              className="w-full flex items-center justify-center gap-xs px-lg py-sm rounded-lg border border-outline-variant bg-surface-container-lowest hover:bg-surface-container-high text-body-sm"
              onClick={() => downloadCurriculaContentTemplate()}
              type="button"
            >
              <span className="material-symbols-outlined text-[18px]">download</span>
              Tải template curricula_content.csv
            </Button>

            <input
              accept=".csv,text/csv,application/vnd.ms-excel"
              className="sr-only"
              onChange={handleFileChange}
              ref={fileInputRef}
              type="file"
            />

            <button
              className="w-full rounded-lg border border-dashed border-outline-variant bg-surface-container-lowest p-lg hover:bg-surface-container-high transition-colors"
              onClick={openFilePicker}
              type="button"
            >
              <span className="flex flex-col items-center gap-sm">
                <span className="material-symbols-outlined text-[32px] text-primary">upload_file</span>
                <span className="font-label-md text-label-md text-on-surface">
                  {mode === "dut"
                    ? "Chọn file DUT (metadata + danh sách học phần)"
                    : "Chọn file CSV danh sách học phần"}
                </span>
                <span className="text-body-sm text-on-surface-variant">
                  {contentFileName ?? "Chưa chọn file"}
                </span>
              </span>
            </button>

            {isValidFile && (
              <p className="text-body-sm text-on-surface-variant">
                Phát hiện <strong>{parsedSubjects.length}</strong> học phần hợp lệ trong file.
              </p>
            )}
          </div>

          <details className="rounded-lg border border-outline-variant/60 p-md">
            <summary className="cursor-pointer font-label-md text-label-md text-on-surface-variant">
              Xem cấu trúc template danh sách học phần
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
              disabled={
                isSubmitting ||
                !isValidFile ||
                (mode === "subjects" && (!selectedCurriculumId || curricula.length === 0))
              }
              type="submit"
            >
              {isSubmitting
                ? "Đang import..."
                : mode === "dut"
                  ? "Tạo CTĐT + học phần"
                  : "Thêm học phần"}
            </Button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}
