"use client";

import { ModalOverlay } from "@/components/ui/ModalOverlay";
import { Button } from "@/components/ui/Button";
import type { StudentReportDetail } from "@/lib/api/lecturerStudentReports.types";

interface ReportDetailModalProps {
  open: boolean;
  report: StudentReportDetail | null;
  isLoading: boolean;
  onClose: () => void;
}

function formatDateTime(value: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function ReportDetailModal({ open, report, isLoading, onClose }: ReportDetailModalProps) {
  if (!open) return null;

  return (
    <ModalOverlay
      maxWidth={720}
      maxHeight={900}
      padded={false}
      onBackdropClick={onClose}
      ariaLabelledBy="report-detail-title"
      panelClassName="overflow-hidden"
    >
      <div className="flex items-center justify-between border-b border-outline-variant/50 p-lg">
        <h2 id="report-detail-title" className="font-headline-sm text-headline-sm text-primary">
          Chi tiết báo cáo
        </h2>
        <button
          type="button"
          className="rounded p-xs text-on-surface-variant hover:bg-surface-container-high"
          onClick={onClose}
          aria-label="Đóng"
        >
          <span className="material-symbols-outlined">close</span>
        </button>
      </div>

      <div className="space-y-lg overflow-y-auto p-lg">
        {isLoading || !report ? (
          <p className="text-on-surface-variant">Đang tải...</p>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-md md:grid-cols-2">
              <InfoItem label="Sinh viên" value={`${report.student_name} (${report.student_code})`} />
              <InfoItem label="Lớp học phần" value={report.course_section.code} />
              <InfoItem label="Loại báo cáo" value={report.type_label} />
              <InfoItem label="Trạng thái" value={report.status_label} />
              <InfoItem label="Thời gian gửi" value={formatDateTime(report.submitted_at)} />
              <InfoItem label="Xử lý lúc" value={formatDateTime(report.resolved_at)} />
            </div>

            {report.chapter_item && (
              <InfoItem
                label="Học liệu liên quan"
                value={`${report.chapter_item.chapter_title ?? ""} — ${report.chapter_item.title}`}
              />
            )}
            {report.quiz && (
              <InfoItem
                label="Quiz liên quan"
                value={`${report.quiz.chapter_title ?? ""} — ${report.quiz.title}`}
              />
            )}

            <div>
              <p className="mb-xs font-label-md text-label-md text-on-surface-variant">Nội dung</p>
              <p className="whitespace-pre-wrap rounded-lg bg-surface-container-low p-md text-body-md text-on-surface">
                {report.content}
              </p>
            </div>

            {report.resolved_by_name && (
              <p className="text-sm text-on-surface-variant">
                Đã xử lý bởi: <strong>{report.resolved_by_name}</strong>
              </p>
            )}
          </>
        )}
      </div>

      <div className="flex justify-end border-t border-outline-variant/50 p-lg">
        <Button
          type="button"
          className="rounded-lg bg-primary px-lg py-sm font-label-md text-label-md text-on-primary"
          onClick={onClose}
        >
          Đóng
        </Button>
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
