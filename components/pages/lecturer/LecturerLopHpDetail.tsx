"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ToastStack } from "@/components/ui/ToastStack";
import { useToast } from "@/hooks/useToast";
import {
  exportLecturerSectionEnrollmentsCsv,
  fetchLecturerCourseSection,
  fetchLecturerSectionEnrollments,
  publishLecturerGradebook,
  recalculateLecturerGradebook,
  updateLecturerEnrollmentGrade,
  updateLecturerGradeComponents,
} from "@/lib/api/lecturerCourseSections";
import type {
  GradeComponentUpsertPayload,
  LecturerCourseSection,
  LecturerEnrollmentRow,
  LecturerGradeComponent,
  LecturerGradebookSummary,
} from "@/lib/api/lecturerCourseSections.types";
import type { CourseSectionStatus } from "@/lib/api/courseSections.types";

function statusBadgeClass(status: CourseSectionStatus): string {
  switch (status) {
    case "in_progress":
      return "bg-tertiary-container/10 text-on-tertiary-container";
    case "ended":
      return "bg-surface-container-highest text-on-surface-variant";
    case "full":
      return "bg-error-container/20 text-error";
    default:
      return "bg-primary-fixed/20 text-on-primary-fixed-variant";
  }
}

function passStatusClass(passStatus: string): string {
  switch (passStatus) {
    case "pass":
      return "text-tertiary font-semibold";
    case "fail":
      return "text-error font-semibold";
    default:
      return "text-on-surface-variant";
  }
}

function toComponentDraft(components: LecturerGradeComponent[]): GradeComponentUpsertPayload[] {
  return components
    .slice()
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((component) => ({
      id: component.id,
      code: component.code,
      name: component.name,
      weight: component.weight,
      max_score: component.max_score,
      sort_order: component.sort_order,
    }));
}

function EditableScoreCell({
  value,
  editable,
  onSave,
}: {
  value: string | null;
  editable: boolean;
  onSave: (next: string) => Promise<void>;
}) {
  const [draft, setDraft] = useState(value ?? "");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setDraft(value ?? "");
  }, [value]);

  if (!editable) {
    return (
      <span className="inline-flex items-center gap-xs justify-center">
        {value ?? "—"}
        <span className="material-symbols-outlined text-[14px] text-on-surface-variant" title="Đồng bộ từ quiz">
          lock
        </span>
      </span>
    );
  }

  return (
    <input
      className="w-16 mx-auto block text-center border border-outline-variant rounded px-xs py-[2px] bg-surface-container-lowest"
      disabled={isSaving}
      onBlur={() => {
        if ((value ?? "") === draft.trim()) return;
        setIsSaving(true);
        void onSave(draft.trim())
          .catch(() => setDraft(value ?? ""))
          .finally(() => setIsSaving(false));
      }}
      onChange={(event) => setDraft(event.target.value)}
      value={draft}
    />
  );
}

export function LecturerLopHpDetailContent() {
  const params = useParams<{ sectionId: string }>();
  const sectionId = Number(params.sectionId);
  const { toasts, showSuccess, showError, dismiss } = useToast();

  const [section, setSection] = useState<LecturerCourseSection | null>(null);
  const [gradeComponents, setGradeComponents] = useState<LecturerGradeComponent[]>([]);
  const [componentDraft, setComponentDraft] = useState<GradeComponentUpsertPayload[]>([]);
  const [gradebookSummary, setGradebookSummary] = useState<LecturerGradebookSummary | null>(null);
  const [enrollments, setEnrollments] = useState<LecturerEnrollmentRow[]>([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [pageSize] = useState(20);

  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingEnrollments, setIsLoadingEnrollments] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [isSavingComponents, setIsSavingComponents] = useState(false);
  const [isRecalculating, setIsRecalculating] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);

  const isValidSectionId = Number.isFinite(sectionId) && sectionId > 0;

  useEffect(() => {
    if (!isValidSectionId) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    void fetchLecturerCourseSection(sectionId)
      .then((data) => {
        setSection(data.section);
        setGradeComponents(data.grade_components);
        setComponentDraft(toComponentDraft(data.grade_components));
        setGradebookSummary(data.gradebook_summary);
      })
      .catch((err) => {
        showError(err instanceof Error ? err.message : "Không thể tải thông tin lớp học phần.");
      })
      .finally(() => setIsLoading(false));
  }, [isValidSectionId, sectionId, showError]);

  const loadEnrollments = useCallback(
    async (pageOverride?: number) => {
      if (!isValidSectionId) return;
      const targetPage = pageOverride ?? page;
      setIsLoadingEnrollments(true);
      try {
        const data = await fetchLecturerSectionEnrollments(sectionId, {
          q: search,
          page: targetPage,
          page_size: pageSize,
        });
        setEnrollments(data.results);
        setCount(data.count);
        setTotalPages(data.total_pages);
        if (data.grade_components.length > 0) {
          setGradeComponents(data.grade_components);
          setComponentDraft(toComponentDraft(data.grade_components));
        }
        if (data.gradebook_summary) {
          setGradebookSummary(data.gradebook_summary);
        }
        if (pageOverride !== undefined) setPage(pageOverride);
      } catch (err) {
        showError(err instanceof Error ? err.message : "Không thể tải danh sách sinh viên.");
      } finally {
        setIsLoadingEnrollments(false);
      }
    },
    [isValidSectionId, page, pageSize, search, sectionId, showError],
  );

  useEffect(() => {
    void loadEnrollments();
  }, [loadEnrollments]);

  const handleSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setPage(1);
    void loadEnrollments(1);
  };

  const handleSaveComponents = async () => {
    if (!isValidSectionId) return;
    setIsSavingComponents(true);
    try {
      const result = await updateLecturerGradeComponents(sectionId, componentDraft);
      setGradeComponents(result.grade_components);
      setComponentDraft(toComponentDraft(result.grade_components));
      setGradebookSummary(result.summary);
      showSuccess("Đã lưu cấu hình thành phần điểm.");
      await loadEnrollments();
    } catch (err) {
      showError(err instanceof Error ? err.message : "Không thể lưu cấu hình điểm.");
    } finally {
      setIsSavingComponents(false);
    }
  };

  const handleRecalculate = async () => {
    if (!isValidSectionId) return;
    setIsRecalculating(true);
    try {
      const result = await recalculateLecturerGradebook(sectionId);
      setGradebookSummary(result.summary);
      showSuccess(`Đã tính lại điểm cho ${result.recalculated_count} sinh viên.`);
      await loadEnrollments();
    } catch (err) {
      showError(err instanceof Error ? err.message : "Không thể tính lại điểm.");
    } finally {
      setIsRecalculating(false);
    }
  };

  const handlePublish = async () => {
    if (!isValidSectionId) return;
    if (!window.confirm("Công bố điểm tổng kết và gửi thông báo cho sinh viên?")) return;
    setIsPublishing(true);
    try {
      const result = await publishLecturerGradebook(sectionId);
      setGradebookSummary(result.summary);
      showSuccess(`Đã công bố điểm cho ${result.published_count} sinh viên.`);
      await loadEnrollments();
    } catch (err) {
      showError(err instanceof Error ? err.message : "Không thể công bố điểm.");
    } finally {
      setIsPublishing(false);
    }
  };

  const handleScoreSave = async (
    enrollmentId: number,
    componentId: number,
    score: string,
  ) => {
    const result = await updateLecturerEnrollmentGrade(sectionId, enrollmentId, {
      component_id: componentId,
      score: score === "" ? null : score,
    });
    setEnrollments((current) =>
      current.map((row) =>
        row.id === enrollmentId
          ? {
              ...row,
              final_grade: result.final_grade,
              pass_status: result.pass_status,
              pass_status_label:
                result.pass_status === "pass"
                  ? "Đạt"
                  : result.pass_status === "fail"
                    ? "Chưa đạt"
                    : "Đang học",
              component_scores: row.component_scores.map((item) =>
                item.component_id === componentId ? { ...item, score: result.score } : item,
              ),
            }
          : row,
      ),
    );
  };

  const handleExport = async () => {
    if (!isValidSectionId) return;
    setIsExporting(true);
    try {
      await exportLecturerSectionEnrollmentsCsv(sectionId, { q: search });
      showSuccess("Đã xuất danh sách sinh viên.");
    } catch (err) {
      showError(err instanceof Error ? err.message : "Không thể xuất CSV.");
    } finally {
      setIsExporting(false);
    }
  };

  const start = count === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, count);

  const componentColumns = useMemo(
    () => gradeComponents.sort((a, b) => a.sort_order - b.sort_order),
    [gradeComponents],
  );

  const draftWeightTotal = useMemo(
    () =>
      componentDraft.reduce((sum, item) => sum + (Number.parseFloat(item.weight) || 0), 0).toFixed(1),
    [componentDraft],
  );

  if (!isValidSectionId) {
    return (
      <div className="p-lg text-error">
        Mã lớp học phần không hợp lệ.{" "}
        <Link className="underline" href="/giang-vien/lop-hp">
          Quay lại danh sách
        </Link>
      </div>
    );
  }

  if (isLoading) {
    return <div className="p-lg text-on-surface-variant">Đang tải thông tin lớp học phần...</div>;
  }

  if (!section) {
    return (
      <div className="p-lg text-error">
        Không tìm thấy lớp học phần hoặc bạn không có quyền truy cập.{" "}
        <Link className="underline" href="/giang-vien/lop-hp">
          Quay lại danh sách
        </Link>
      </div>
    );
  }

  return (
    <>
      <nav className="flex items-center gap-xs text-body-sm text-on-surface-variant mb-md">
        <Link className="hover:text-primary transition-colors" href="/giang-vien/lop-hp">
          Quản lý lớp học phần
        </Link>
        <span className="material-symbols-outlined text-[16px]">chevron_right</span>
        <span className="text-on-surface font-medium">Chi tiết lớp học phần</span>
      </nav>

      <header className="mb-xl">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-md">
          <div>
            <h2 className="font-headline-lg text-headline-lg font-bold text-primary mb-xs">
              {section.display_title}
            </h2>
            <p className="text-on-surface-variant font-body-md">
              Mã lớp học phần: <span className="font-mono font-semibold text-on-surface">{section.code}</span>
              {" · "}
              {section.subject_code} — {section.subject_name}
            </p>
          </div>
          <span
            className={`inline-flex self-start items-center gap-xs px-md py-xs rounded-full text-body-sm font-bold ${statusBadgeClass(section.status)}`}
          >
            {section.status_label}
          </span>
        </div>

        <div className="mt-lg grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-md">
          <div className="bg-surface-container-low p-md rounded-xl border border-outline-variant/50">
            <p className="text-label-sm text-on-surface-variant mb-xs">Học kỳ</p>
            <p className="font-semibold text-on-surface">{section.semester_name}</p>
          </div>
          <div className="bg-surface-container-low p-md rounded-xl border border-outline-variant/50">
            <p className="text-label-sm text-on-surface-variant mb-xs">Sĩ số</p>
            <p className="font-semibold text-on-surface">
              {section.enrolled_count}/{section.capacity}
            </p>
          </div>
          <div className="bg-surface-container-low p-md rounded-xl border border-outline-variant/50">
            <p className="text-label-sm text-on-surface-variant mb-xs">Giảng viên</p>
            <p className="font-semibold text-on-surface">{section.lecturer_name}</p>
            <p className="text-body-sm text-on-surface-variant">{section.lecturer_code}</p>
          </div>
          <div className="bg-surface-container-low p-md rounded-xl border border-outline-variant/50">
            <p className="text-label-sm text-on-surface-variant mb-xs">Thành phần điểm</p>
            <p className="font-semibold text-on-surface">{componentColumns.length} cột điểm</p>
          </div>
        </div>
      </header>

      <section className="bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant/50 p-lg mb-lg">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-md mb-md">
          <div>
            <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold">
              Thành phần điểm
            </h3>
            <p className="text-body-sm text-on-surface-variant mt-xs">
              Tổng trọng số:{" "}
              <strong className={gradebookSummary?.weights_valid ? "text-tertiary" : "text-error"}>
                {draftWeightTotal}%
              </strong>
              {gradebookSummary ? (
                <> · Ngưỡi đạt: {gradebookSummary.pass_threshold}/10</>
              ) : null}
            </p>
          </div>
          <div className="flex flex-wrap gap-sm">
            <Button
              disabled={isSavingComponents}
              onClick={() => void handleSaveComponents()}
              type="button"
            >
              {isSavingComponents ? "Đang lưu..." : "Lưu cấu hình"}
            </Button>
            <Button
              disabled={isRecalculating}
              onClick={() => void handleRecalculate()}
              type="button"
            >
              {isRecalculating ? "Đang tính..." : "Tính lại tổng kết"}
            </Button>
            <Button
              className="bg-primary text-on-primary"
              disabled={isPublishing || !gradebookSummary?.weights_valid}
              onClick={() => void handlePublish()}
              type="button"
            >
              {isPublishing ? "Đang công bố..." : "Công bố điểm"}
            </Button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[640px]">
            <thead>
              <tr className="bg-surface-container-low text-primary border-b border-outline-variant">
                <th className="px-md py-sm font-label-md">Mã</th>
                <th className="px-md py-sm font-label-md">Tên thành phần</th>
                <th className="px-md py-sm font-label-md text-center">Trọng số (%)</th>
                <th className="px-md py-sm font-label-md text-center">Max</th>
                <th className="px-md py-sm font-label-md text-center">Nguồn</th>
              </tr>
            </thead>
            <tbody className="text-body-sm">
              {componentDraft.map((component, index) => {
                const linked = gradeComponents.find((item) => item.id === component.id)?.is_quiz_linked;
                return (
                  <tr className="border-b border-outline-variant/40" key={component.id ?? `new-${index}`}>
                    <td className="px-md py-sm">
                      {linked ? (
                        <span className="font-mono">{component.code}</span>
                      ) : (
                        <input
                          className="w-20 border border-outline-variant rounded px-xs py-[2px]"
                          onChange={(event) =>
                            setComponentDraft((current) =>
                              current.map((row, rowIndex) =>
                                rowIndex === index ? { ...row, code: event.target.value.toUpperCase() } : row,
                              ),
                            )
                          }
                          value={component.code}
                        />
                      )}
                    </td>
                    <td className="px-md py-sm">
                      {linked ? (
                        component.name
                      ) : (
                        <input
                          className="w-full min-w-[140px] border border-outline-variant rounded px-xs py-[2px]"
                          onChange={(event) =>
                            setComponentDraft((current) =>
                              current.map((row, rowIndex) =>
                                rowIndex === index ? { ...row, name: event.target.value } : row,
                              ),
                            )
                          }
                          value={component.name}
                        />
                      )}
                    </td>
                    <td className="px-md py-sm text-center">
                      <input
                        className="w-16 text-center border border-outline-variant rounded px-xs py-[2px]"
                        onChange={(event) =>
                          setComponentDraft((current) =>
                            current.map((row, rowIndex) =>
                              rowIndex === index ? { ...row, weight: event.target.value } : row,
                            ),
                          )
                        }
                        value={component.weight}
                      />
                    </td>
                    <td className="px-md py-sm text-center">
                      {linked ? (
                        component.max_score
                      ) : (
                        <input
                          className="w-16 text-center border border-outline-variant rounded px-xs py-[2px]"
                          onChange={(event) =>
                            setComponentDraft((current) =>
                              current.map((row, rowIndex) =>
                                rowIndex === index ? { ...row, max_score: event.target.value } : row,
                              ),
                            )
                          }
                          value={component.max_score}
                        />
                      )}
                    </td>
                    <td className="px-md py-sm text-center text-on-surface-variant">
                      {linked ? "Quiz tự động" : "Nhập tay"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bg-surface-container-lowest p-lg rounded-xl shadow-sm mb-lg flex flex-col lg:flex-row items-center justify-between gap-md border border-outline-variant/50">
        <form
          className="flex flex-wrap items-center gap-md w-full lg:w-auto"
          onSubmit={handleSearchSubmit}
        >
          <div className="relative min-w-[280px] flex-1 lg:flex-none">
            <span className="material-symbols-outlined absolute left-md top-1/2 -translate-y-1/2 text-outline">
              search
            </span>
            <Input
              className="w-full pl-xl pr-md py-sm border border-outline-variant rounded-lg focus:border-primary focus:ring-1 focus:ring-primary outline-none text-body-sm"
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm theo MSSV, họ tên..."
              value={search}
            />
          </div>
          <Button
            className="px-md py-sm rounded-lg border border-outline-variant hover:bg-surface-container-high text-body-sm"
            type="submit"
          >
            Lọc
          </Button>
        </form>

        <Button
          className="flex items-center gap-xs px-lg py-sm bg-primary text-on-primary rounded-lg font-semibold hover:brightness-110 disabled:opacity-60"
          disabled={isExporting}
          onClick={() => void handleExport()}
          type="button"
        >
          <span className="material-symbols-outlined text-[18px]">download</span>
          {isExporting ? "Đang xuất..." : "Xuất CSV"}
        </Button>
      </section>

      <div className="bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant/50 overflow-hidden mb-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="bg-surface-container-low text-primary font-bold border-b border-outline-variant">
                <th className="px-md py-md font-label-md">STT</th>
                <th className="px-md py-md font-label-md">MSSV</th>
                <th className="px-md py-md font-label-md">Họ và tên</th>
                {componentColumns.map((component) => (
                  <th className="px-md py-md font-label-md text-center" key={component.id}>
                    <div>{component.name}</div>
                    <div className="text-[11px] font-normal text-on-surface-variant">
                      ({component.weight}% · max {component.max_score})
                    </div>
                  </th>
                ))}
                <th className="px-md py-md font-label-md text-center">Tổng kết</th>
                <th className="px-md py-md font-label-md">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="text-on-surface-variant font-body-sm">
              {isLoadingEnrollments ? (
                <tr>
                  <td className="px-md py-xl text-center" colSpan={5 + componentColumns.length}>
                    Đang tải danh sách sinh viên...
                  </td>
                </tr>
              ) : enrollments.length === 0 ? (
                <tr>
                  <td className="px-md py-xl text-center" colSpan={5 + componentColumns.length}>
                    Chưa có sinh viên đăng ký lớp học phần này.
                  </td>
                </tr>
              ) : (
                enrollments.map((row, index) => {
                  const scoreByComponentId = Object.fromEntries(
                    row.component_scores.map((item) => [item.component_id, item]),
                  );
                  return (
                    <tr className="hover:bg-surface-container-high transition-colors" key={row.id}>
                      <td className="px-md py-md">{String(start + index).padStart(2, "0")}</td>
                      <td className="px-md py-md font-mono font-semibold text-primary">
                        {row.student_code}
                      </td>
                      <td className="px-md py-md font-medium text-on-surface">{row.student_name}</td>
                      {componentColumns.map((component) => {
                        const scoreItem = scoreByComponentId[component.id];
                        return (
                          <td className="px-md py-md text-center" key={component.id}>
                            <EditableScoreCell
                              editable={!component.is_quiz_linked}
                              onSave={(next) => handleScoreSave(row.id, component.id, next)}
                              value={scoreItem?.score ?? null}
                            />
                          </td>
                        );
                      })}
                      <td className="px-md py-md text-center font-semibold text-on-surface">
                        {row.final_grade ?? "—"}
                      </td>
                      <td className={`px-md py-md ${passStatusClass(row.pass_status)}`}>
                        {row.pass_status_label}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <footer className="p-md bg-surface-container-low flex flex-col sm:flex-row items-center justify-between gap-md">
          <span className="text-body-sm text-on-surface-variant">
            Hiển thị {start} - {end} trong tổng số {count} sinh viên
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

      <ToastStack onDismiss={dismiss} toasts={toasts} />
    </>
  );
}
