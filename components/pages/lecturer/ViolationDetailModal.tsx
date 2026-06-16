"use client";

import { ModalOverlay } from "@/components/ui/ModalOverlay";
import { Button } from "@/components/ui/Button";
import type { LecturerProctoringViolation } from "@/lib/api/lecturerProctoring.types";

interface ViolationDetailModalProps {
  open: boolean;
  violation: LecturerProctoringViolation | null;
  isLoading: boolean;
  isSaving: boolean;
  onClose: () => void;
  onToggleReviewed: (isReviewed: boolean) => void;
}

function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function severityClass(severity: string): string {
  switch (severity) {
    case "high":
      return "bg-error/10 text-error";
    case "medium":
      return "bg-secondary-container/20 text-on-secondary-container";
    default:
      return "bg-surface-tint/10 text-primary";
  }
}

export function ViolationDetailModal({
  open,
  violation,
  isLoading,
  isSaving,
  onClose,
  onToggleReviewed,
}: ViolationDetailModalProps) {
  if (!open) return null;

  return (
    <ModalOverlay
      maxWidth={720}
      maxHeight={900}
      padded={false}
      onBackdropClick={onClose}
      panelClassName="overflow-hidden"
    >
      <div className="flex items-center justify-between border-b border-outline-variant/50 p-lg">
        <h2 className="font-headline-sm text-headline-sm text-primary">Chi tiết vi phạm</h2>
        <button
          type="button"
          className="rounded p-xs text-on-surface-variant hover:bg-surface-container-high"
          onClick={onClose}
        >
          <span className="material-symbols-outlined">close</span>
        </button>
      </div>

      <div className="space-y-lg overflow-y-auto p-lg">
        {isLoading || !violation ? (
          <p className="text-on-surface-variant">Đang tải...</p>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-md md:grid-cols-2">
              <InfoItem label="Sinh viên" value={`${violation.student.full_name} (${violation.student.user_code})`} />
              <InfoItem label="Lớp học phần" value={violation.course_section.display_title} />
              <InfoItem label="Quiz" value={violation.quiz.title || "—"} />
              <InfoItem label="Thời gian" value={formatDateTime(violation.detected_at)} />
              <InfoItem label="Loại vi phạm" value={violation.violation_type_label} />
              <div>
                <p className="font-label-md text-label-md text-on-surface-variant">Mức độ</p>
                <span className={`mt-xs inline-flex rounded px-sm py-xs text-[10px] font-bold uppercase ${severityClass(violation.severity)}`}>
                  {violation.severity_label}
                </span>
              </div>
            </div>

            <div>
              <p className="mb-xs font-label-md text-label-md text-on-surface-variant">Mô tả</p>
              <p className="whitespace-pre-wrap rounded-lg bg-surface-container-low p-md text-body-md">
                {violation.description}
              </p>
            </div>

            <div className="flex items-center justify-between rounded-lg border border-outline-variant/50 p-md">
              <div>
                <p className="font-label-md text-label-md text-on-surface-variant">Trạng thái xử lý</p>
                <p className="font-body-md text-body-md text-on-surface">
                  {violation.is_reviewed ? "Đã xử lý" : "Chưa xử lý"}
                </p>
              </div>
              <Button
                type="button"
                className="rounded-lg bg-primary px-lg py-sm font-label-md text-label-md text-on-primary disabled:opacity-50"
                disabled={isSaving}
                onClick={() => onToggleReviewed(!violation.is_reviewed)}
              >
                {isSaving ? "Đang lưu..." : violation.is_reviewed ? "Đánh dấu chưa xử lý" : "Đánh dấu đã xử lý"}
              </Button>
            </div>
          </>
        )}
      </div>
    </ModalOverlay>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="font-label-md text-label-md text-on-surface-variant">{label}</p>
      <p className="font-body-md text-body-md text-on-surface">{value}</p>
    </div>
  );
}
