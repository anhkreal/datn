"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { fetchCurriculum, fetchCurriculumSubjects } from "@/lib/api/curricula";
import type {
  Curriculum,
  CurriculumStatus,
  CurriculumSubjectDetail,
} from "@/lib/api/curricula.types";

interface CurriculumDetailModalProps {
  open: boolean;
  curriculumId: number | null;
  onClose: () => void;
  onEdit: (curriculum: Curriculum) => void;
  onDelete: (curriculum: Curriculum) => void;
  onImportSubjects: (curriculum: Curriculum) => void;
}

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

function formatRelations(codes: string[]): string {
  return codes.length > 0 ? codes.join(", ") : "—";
}

function InfoItem({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="rounded-lg border border-outline-variant/60 bg-surface-container-low px-md py-sm">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-on-surface-variant">
        {label}
      </p>
      <p className="mt-xs text-body-sm font-medium text-on-surface break-words">{value}</p>
    </div>
  );
}

export function CurriculumDetailModal({
  open,
  curriculumId,
  onClose,
  onEdit,
  onDelete,
  onImportSubjects,
}: CurriculumDetailModalProps) {
  const [mounted, setMounted] = useState(false);
  const [curriculum, setCurriculum] = useState<Curriculum | null>(null);
  const [subjects, setSubjects] = useState<CurriculumSubjectDetail[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [semesterFilter, setSemesterFilter] = useState<string>("all");

  useEffect(() => {
    setMounted(true);
  }, []);

  const loadDetail = useCallback(async () => {
    if (!curriculumId) return;
    setIsLoading(true);
    setError(null);
    try {
      const [curriculumData, subjectData] = await Promise.all([
        fetchCurriculum(curriculumId),
        fetchCurriculumSubjects(curriculumId),
      ]);
      setCurriculum(curriculumData);
      setSubjects(subjectData);
      setSemesterFilter("all");
    } catch (err) {
      setCurriculum(null);
      setSubjects([]);
      setError(err instanceof Error ? err.message : "Không thể tải chi tiết CTĐT.");
    } finally {
      setIsLoading(false);
    }
  }, [curriculumId]);

  useEffect(() => {
    if (!open || !curriculumId) {
      setCurriculum(null);
      setSubjects([]);
      setError(null);
      return;
    }
    void loadDetail();
  }, [open, curriculumId, loadDetail]);

  if (!open || !mounted) return null;

  const semesterOptions = Array.from(
    new Set(subjects.map((subject) => subject.semester_number)),
  ).sort((a, b) => a - b);

  const filteredSubjects =
    semesterFilter === "all"
      ? subjects
      : subjects.filter((subject) => String(subject.semester_number) === semesterFilter);

  return createPortal(
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-md sm:p-lg">
      <button
        aria-label="Đóng"
        className="absolute inset-0 z-0 bg-black/40"
        onClick={onClose}
        type="button"
      />
      <div
        className="relative z-10 flex w-[min(1100px,calc(100vw-2rem))] max-h-[92vh] flex-col overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest shadow-xl"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-md border-b border-outline-variant px-xl py-lg">
          <div className="min-w-0">
            <p className="font-label-md text-label-md text-on-surface-variant">Chi tiết CTĐT</p>
            <h3 className="font-headline-md text-headline-md font-bold text-primary truncate">
              {curriculum?.display_name ?? "Đang tải..."}
            </h3>
            {curriculum && (
              <p className="mt-xs text-body-sm text-on-surface-variant">
                Mã khung{" "}
                <span className="font-mono font-semibold text-primary">
                  {curriculum.framework_code}
                </span>
                {" · "}
                {curriculum.major_code} — {curriculum.major_name}
              </p>
            )}
          </div>
          <button
            className="rounded-lg p-sm text-on-surface-variant hover:bg-surface-container-high transition-colors shrink-0"
            onClick={onClose}
            title="Đóng"
            type="button"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-xl py-lg space-y-lg">
          {isLoading ? (
            <div className="py-xl text-center text-on-surface-variant">Đang tải dữ liệu...</div>
          ) : error ? (
            <div className="rounded-lg border border-error/30 bg-error-container/20 px-md py-md text-body-sm text-error">
              {error}
            </div>
          ) : curriculum ? (
            <>
              <div className="flex flex-wrap items-center gap-sm">
                <span
                  className={`inline-flex items-center gap-xs px-sm py-xs rounded-full text-[12px] font-bold ${statusBadgeClass(curriculum.status)}`}
                >
                  {curriculum.status_label}
                </span>
                <span className="text-body-sm text-on-surface-variant">
                  {curriculum.subject_count} học phần · {curriculum.total_credits} tín chỉ
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-sm">
                <InfoItem label="Chương trình" value={curriculum.program_name} />
                <InfoItem
                  label="Chuyên ngành / Đặc thù"
                  value={curriculum.specialization ?? "—"}
                />
                <InfoItem label="Khoa quản lý" value={curriculum.faculty_name} />
                <InfoItem label="Ngôn ngữ đào tạo" value={curriculum.training_language} />
                <InfoItem
                  label="Thời gian khung"
                  value={`HK ${curriculum.start_semester}/${curriculum.start_year} → HK ${curriculum.end_semester}/${curriculum.end_year}`}
                />
                <InfoItem label="Số học kỳ" value={String(curriculum.total_semesters)} />
                <InfoItem label="Khóa tuyển" value={curriculum.cohort_label} />
                <InfoItem label="Ngày cập nhật" value={formatDate(curriculum.updated_at)} />
                <InfoItem
                  label="File nguồn"
                  value={curriculum.source_file_name ?? "—"}
                />
              </div>

              <div>
                <div className="mb-md flex flex-col sm:flex-row sm:items-center sm:justify-between gap-sm">
                  <div>
                    <h4 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
                      Danh sách học phần
                    </h4>
                    <p className="text-body-sm text-on-surface-variant">
                      {filteredSubjects.length}/{subjects.length} học phần
                    </p>
                  </div>
                  <Select
                    variant="filter"
                    onChange={(event) => setSemesterFilter(event.target.value)}
                    value={semesterFilter}
                  >
                    <option value="all">Tất cả học kỳ</option>
                    {semesterOptions.map((semester) => (
                      <option key={semester} value={String(semester)}>
                        Học kỳ {semester}
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="overflow-x-auto rounded-xl border border-outline-variant/60">
                  <table className="w-full min-w-[880px] text-left border-collapse">
                    <thead>
                      <tr className="bg-surface-container-low text-primary font-bold border-b border-outline-variant">
                        <th className="px-md py-sm font-label-md">TT</th>
                        <th className="px-md py-sm font-label-md text-center">HK</th>
                        <th className="px-md py-sm font-label-md">Mã HP</th>
                        <th className="px-md py-sm font-label-md">Tên học phần</th>
                        <th className="px-md py-sm font-label-md text-center">TC</th>
                        <th className="px-md py-sm font-label-md">Học trước</th>
                        <th className="px-md py-sm font-label-md">Song hành</th>
                        <th className="px-md py-sm font-label-md">Tiên quyết</th>
                      </tr>
                    </thead>
                    <tbody className="text-on-surface-variant font-body-sm">
                      {filteredSubjects.length === 0 ? (
                        <tr>
                          <td className="px-md py-lg text-center" colSpan={8}>
                            Chưa có học phần trong khung CTĐT này.
                          </td>
                        </tr>
                      ) : (
                        filteredSubjects.map((subject) => (
                          <tr
                            className="border-b border-outline-variant/40 hover:bg-surface-container-high/60"
                            key={subject.id}
                          >
                            <td className="px-md py-sm">{subject.sort_order}</td>
                            <td className="px-md py-sm text-center">{subject.semester_number}</td>
                            <td className="px-md py-sm font-mono font-semibold text-primary">
                              {subject.subject_code}
                            </td>
                            <td className="px-md py-sm text-on-surface">
                              {subject.subject_name}
                              {subject.symbol ? (
                                <span className="ml-xs text-body-sm text-on-surface-variant">
                                  ({subject.symbol})
                                </span>
                              ) : null}
                            </td>
                            <td className="px-md py-sm text-center">{subject.credits}</td>
                            <td className="px-md py-sm">
                              {formatRelations(subject.prior_study_ids)}
                            </td>
                            <td className="px-md py-sm">
                              {formatRelations(subject.corequisite_ids)}
                            </td>
                            <td className="px-md py-sm">
                              {formatRelations(subject.strict_prerequisite_ids)}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : null}
        </div>

        {curriculum && !isLoading && !error && (
          <div className="flex flex-wrap items-center justify-end gap-sm border-t border-outline-variant px-xl py-md">
            <Button
              className="px-lg py-sm rounded-lg border border-outline-variant"
              onClick={onClose}
              type="button"
            >
              Đóng
            </Button>
            <Button
              className="flex items-center gap-xs px-lg py-sm rounded-lg border border-outline-variant hover:bg-surface-container-high"
              onClick={() => onImportSubjects(curriculum)}
              type="button"
            >
              <span className="material-symbols-outlined text-[18px]">upload_file</span>
              Nhập thêm học phần
            </Button>
            <Button
              className="flex items-center gap-xs px-lg py-sm rounded-lg bg-secondary text-on-secondary hover:brightness-110"
              onClick={() => onEdit(curriculum)}
              type="button"
            >
              <span className="material-symbols-outlined text-[18px]">edit</span>
              Chỉnh sửa CTĐT
            </Button>
            <Button
              className="flex items-center gap-xs px-lg py-sm rounded-lg bg-error text-on-error hover:brightness-110"
              onClick={() => onDelete(curriculum)}
              type="button"
            >
              <span className="material-symbols-outlined text-[18px]">delete</span>
              Xóa CTĐT
            </Button>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
