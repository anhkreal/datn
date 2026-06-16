"use client";

import { useCallback, useEffect, useState } from "react";
import { CourseSectionBulkImportModal } from "@/components/pages/admin/course-sections/CourseSectionBulkImportModal";
import { CourseSectionFormModal } from "@/components/pages/admin/course-sections/CourseSectionFormModal";
import { EnrollmentBulkImportModal } from "@/components/pages/admin/course-sections/EnrollmentBulkImportModal";
import { EnrollmentCreditsConfirmModal } from "@/components/pages/admin/course-sections/EnrollmentCreditsConfirmModal";
import { TeachingCourseBulkImportModal } from "@/components/pages/admin/course-sections/TeachingCourseBulkImportModal";
import { TeachingCourseFormModal } from "@/components/pages/admin/course-sections/TeachingCourseFormModal";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ToastStack } from "@/components/ui/ToastStack";
import { Input } from "@/components/ui/Input";
import { useConfirmDialog } from "@/hooks/useConfirmDialog";
import { useToast } from "@/hooks/useToast";
import { EMPTY_LIST } from "@/lib/uiCopy";
import { bulkCreateEnrollments } from "@/lib/api/enrollments";
import type { EnrollmentFormPayload } from "@/lib/api/enrollments.types";
import {
  bulkCreateCourseSections,
  bulkCreateTeachingCourses,
  createCourseSection,
  createTeachingCourse,
  deleteCourseSection,
  deleteTeachingCourse,
  fetchCourseSections,
  fetchSemesters,
  fetchTeachingCourses,
  updateCourseSection,
  updateTeachingCourse,
} from "@/lib/api/courseSections";
import type {
  CourseSection,
  CourseSectionFormPayload,
  CourseSectionStatus,
  HocPhanViewMode,
  Semester,
  TeachingCourse,
  TeachingCourseFormPayload,
} from "@/lib/api/courseSections.types";

function statusBadgeClass(status: CourseSectionStatus): string {
  switch (status) {
    case "in_progress":
      return "bg-on-tertiary-container/10 text-on-tertiary-container";
    case "ended":
      return "bg-surface-container-highest text-on-surface-variant";
    case "full":
      return "bg-error-container/20 text-error";
    default:
      return "bg-primary-fixed/20 text-on-primary-fixed-variant";
  }
}

function enrollmentPercent(enrolled: number, capacity: number): number {
  if (capacity <= 0) return 0;
  return Math.min(100, Math.round((enrolled / capacity) * 100));
}

export function AdminHocPhanContent() {
  const [viewMode, setViewMode] = useState<HocPhanViewMode>("course_sections");

  const [teachingCourses, setTeachingCourses] = useState<TeachingCourse[]>([]);
  const [courseSections, setCourseSections] = useState<CourseSection[]>([]);
  const [semesters, setSemesters] = useState<Semester[]>([]);

  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [pageSize] = useState(10);

  const [search, setSearch] = useState("");
  const [semesterFilter, setSemesterFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [publishedFilter, setPublishedFilter] = useState("all");

  const [isLoading, setIsLoading] = useState(true);
  const { toasts, showSuccess, showError, dismiss } = useToast();
  const { confirm, dialogProps } = useConfirmDialog();

  const [tcFormOpen, setTcFormOpen] = useState(false);
  const [tcFormMode, setTcFormMode] = useState<"create" | "edit">("create");
  const [selectedTeachingCourse, setSelectedTeachingCourse] = useState<TeachingCourse | null>(null);

  const [csFormOpen, setCsFormOpen] = useState(false);
  const [csFormMode, setCsFormMode] = useState<"create" | "edit">("create");
  const [selectedCourseSection, setSelectedCourseSection] = useState<CourseSection | null>(null);
  const [csBulkOpen, setCsBulkOpen] = useState(false);
  const [tcBulkOpen, setTcBulkOpen] = useState(false);
  const [enrollBulkOpen, setEnrollBulkOpen] = useState(false);
  const [creditsConfirmOpen, setCreditsConfirmOpen] = useState(false);
  const [creditsConfirmSection, setCreditsConfirmSection] = useState<CourseSection | null>(null);

  useEffect(() => {
    void fetchSemesters()
      .then(setSemesters)
      .catch(() => setSemesters([]));
  }, []);

  const loadTeachingCourses = useCallback(
    async (pageOverride?: number) => {
      const targetPage = pageOverride ?? page;
      setIsLoading(true);
      try {
        const data = await fetchTeachingCourses({
          q: search,
          is_published: publishedFilter,
          page: targetPage,
          page_size: pageSize,
        });
        setTeachingCourses(data.results);
        setCount(data.count);
        setTotalPages(data.total_pages);
        if (pageOverride !== undefined) setPage(pageOverride);
      } catch (err) {
        showError(err instanceof Error ? err.message : "Không thể tải danh sách.");
      } finally {
        setIsLoading(false);
      }
    },
    [page, pageSize, publishedFilter, search, showError],
  );

  const loadCourseSections = useCallback(
    async (pageOverride?: number) => {
      const targetPage = pageOverride ?? page;
      setIsLoading(true);
      try {
        const data = await fetchCourseSections({
          q: search,
          semester: semesterFilter,
          status: statusFilter,
          page: targetPage,
          page_size: pageSize,
        });
        setCourseSections(data.results);
        setCount(data.count);
        setTotalPages(data.total_pages);
        if (pageOverride !== undefined) setPage(pageOverride);
      } catch (err) {
        showError(err instanceof Error ? err.message : "Không thể tải danh sách.");
      } finally {
        setIsLoading(false);
      }
    },
    [page, pageSize, search, semesterFilter, statusFilter, showError],
  );

  const loadData = useCallback(
    async (pageOverride?: number) => {
      if (viewMode === "teaching_courses") {
        await loadTeachingCourses(pageOverride);
      } else {
        await loadCourseSections(pageOverride);
      }
    },
    [loadCourseSections, loadTeachingCourses, viewMode],
  );

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleViewModeChange = (mode: HocPhanViewMode) => {
    setViewMode(mode);
    setPage(1);
    setSearch("");
    setSemesterFilter("all");
    setStatusFilter("all");
    setPublishedFilter("all");
  };

  const handleSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setPage(1);
    void loadData(1);
  };

  const handleSaveTeachingCourse = async (payload: TeachingCourseFormPayload) => {
    if (tcFormMode === "create") {
      await createTeachingCourse(payload);
      showSuccess("Đã thêm khóa học giảng dạy.");
      await loadTeachingCourses(1);
      return;
    }
    if (selectedTeachingCourse) {
      await updateTeachingCourse(selectedTeachingCourse.id, payload);
      showSuccess("Đã cập nhật khóa học giảng dạy.");
      await loadTeachingCourses();
    }
  };

  const handleSaveCourseSection = async (payload: CourseSectionFormPayload) => {
    if (csFormMode === "create") {
      await createCourseSection(payload);
      showSuccess("Đã thêm lớp học phần.");
      await loadCourseSections(1);
      return;
    }
    if (selectedCourseSection) {
      await updateCourseSection(selectedCourseSection.id, payload);
      showSuccess("Đã cập nhật lớp học phần.");
      await loadCourseSections();
    }
  };

  const formatBulkErrors = (
    errors: Array<{ row: number; detail: string }>,
    fallback = "Import thất bại.",
  ) => {
    if (errors.length === 0) return fallback;
    const maxShown = 8;
    const lines = errors.slice(0, maxShown).map((item) => `Dòng ${item.row}: ${item.detail}`);
    if (errors.length > maxShown) {
      lines.push(`... và ${errors.length - maxShown} lỗi khác.`);
    }
    return lines.join("\n");
  };

  const handleBulkImportSections = async (sections: CourseSectionFormPayload[]) => {
    const result = await bulkCreateCourseSections(sections);
    if (result.created_count === 0) {
      throw new Error(formatBulkErrors(result.errors));
    }
    if (result.error_count > 0) {
      showSuccess(
        `Import thành công ${result.created_count}/${sections.length} lớp. ${result.error_count} dòng lỗi.`,
      );
    } else {
      showSuccess(`Đã import ${result.created_count} lớp học phần.`);
    }
    await loadCourseSections(1);
  };

  const handleBulkImportTeachingCourses = async (courses: TeachingCourseFormPayload[]) => {
    const result = await bulkCreateTeachingCourses(courses);
    if (result.created_count === 0) {
      throw new Error(formatBulkErrors(result.errors));
    }
    if (result.error_count > 0) {
      showSuccess(
        `Import thành công ${result.created_count}/${courses.length} khóa học. ${result.error_count} dòng lỗi.`,
      );
    } else {
      showSuccess(`Đã import ${result.created_count} khóa học giảng dạy.`);
    }
    await loadTeachingCourses(1);
  };

  const handleBulkImportEnrollments = async (enrollments: EnrollmentFormPayload[]) => {
    const result = await bulkCreateEnrollments(enrollments);
    if (result.created_count === 0) {
      throw new Error(formatBulkErrors(result.errors));
    }
    if (result.error_count > 0) {
      showSuccess(
        `Import thành công ${result.created_count}/${enrollments.length} sinh viên. ${result.error_count} dòng lỗi.`,
      );
    } else {
      showSuccess(`Đã thêm ${result.created_count} sinh viên vào lớp học phần.`);
    }
    await loadCourseSections(1);
  };

  const handleDeleteTeachingCourse = async (course: TeachingCourse) => {
    const confirmed = await confirm({
      title: "Xóa khóa học giảng dạy",
      message: `Bạn có chắc muốn xóa khóa học "${course.title}" (${course.subject_code})?\nHành động này không thể hoàn tác.`,
      confirmLabel: "Xóa",
    });
    if (!confirmed) return;

    try {
      await deleteTeachingCourse(course.id);
      showSuccess("Đã xóa khóa học giảng dạy.");
      await loadTeachingCourses();
    } catch (err) {
      showError(err instanceof Error ? err.message : "Không thể xóa.");
    }
  };

  const handleDeleteCourseSection = async (section: CourseSection) => {
    const confirmed = await confirm({
      title: "Xóa lớp học phần",
      message: `Bạn có chắc muốn xóa lớp học phần "${section.code}"?\nHành động này không thể hoàn tác.`,
      confirmLabel: "Xóa",
    });
    if (!confirmed) return;

    try {
      await deleteCourseSection(section.id);
      showSuccess("Đã xóa lớp học phần.");
      await loadCourseSections();
    } catch (err) {
      showError(err instanceof Error ? err.message : "Không thể xóa.");
    }
  };

  const start = count === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, count);

  return (
    <>
      <header className="mb-xl">
        <h2 className="font-headline-lg text-headline-lg font-bold text-primary mb-xs">
          Học phần
        </h2>
        <p className="text-on-surface-variant font-body-md max-w-3xl">
          Khóa giảng dạy và lớp học phần theo học kỳ.
        </p>
      </header>

      <div className="mb-lg inline-flex rounded-xl border border-outline-variant bg-surface-container-low p-xs">
        <button
          className={`px-lg py-sm rounded-lg text-body-sm font-label-md transition-colors ${
            viewMode === "teaching_courses"
              ? "bg-primary text-on-primary shadow-sm"
              : "text-on-surface-variant hover:bg-surface-container-high"
          }`}
          onClick={() => handleViewModeChange("teaching_courses")}
          type="button"
        >
          Khóa học giảng dạy
        </button>
        <button
          className={`px-lg py-sm rounded-lg text-body-sm font-label-md transition-colors ${
            viewMode === "course_sections"
              ? "bg-primary text-on-primary shadow-sm"
              : "text-on-surface-variant hover:bg-surface-container-high"
          }`}
          onClick={() => handleViewModeChange("course_sections")}
          type="button"
        >
          Lớp học phần
        </button>
      </div>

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
              placeholder={
                viewMode === "teaching_courses"
                  ? "Tìm theo mã HP, tên môn, giảng viên..."
                  : "Tìm theo mã lớp, mã HP, giảng viên..."
              }
              value={search}
            />
          </div>

          {viewMode === "course_sections" ? (
            <>
              <Select
                variant="filterWide"
                onChange={(e) => {
                  setSemesterFilter(e.target.value);
                  setPage(1);
                }}
                value={semesterFilter}
              >
                <option value="all">Tất cả học kỳ</option>
                {semesters.map((semester) => (
                  <option key={semester.id} value={semester.code}>
                    {semester.name}
                  </option>
                ))}
              </Select>
              <Select
                variant="filter"
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                value={statusFilter}
              >
                <option value="all">Tất cả trạng thái</option>
                <option value="not_started">Chưa bắt đầu</option>
                <option value="in_progress">Đang diễn ra</option>
                <option value="ended">Đã kết thúc</option>
                <option value="full">Lớp đã đầy</option>
              </Select>
            </>
          ) : (
            <Select
              variant="filterWide"
              onChange={(e) => {
                setPublishedFilter(e.target.value);
                setPage(1);
              }}
              value={publishedFilter}
            >
              <option value="all">Tất cả trạng thái xuất bản</option>
              <option value="true">Đã xuất bản</option>
              <option value="false">Chưa xuất bản</option>
            </Select>
          )}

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
            onClick={() => {
              if (viewMode === "teaching_courses") {
                setTcFormMode("create");
                setSelectedTeachingCourse(null);
                setTcFormOpen(true);
              } else {
                setCsFormMode("create");
                setSelectedCourseSection(null);
                setCsFormOpen(true);
              }
            }}
            type="button"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            Thêm thủ công
          </Button>
          <Button
            className="flex items-center gap-xs px-lg py-sm bg-primary text-white rounded-lg font-bold hover:brightness-125 active:scale-95 transition-all text-body-sm"
            onClick={() => {
              if (viewMode === "teaching_courses") {
                setTcBulkOpen(true);
              } else {
                setCsBulkOpen(true);
              }
            }}
            type="button"
          >
            <span className="material-symbols-outlined text-[18px]">upload_file</span>
            Nhập CSV
          </Button>
          {viewMode === "course_sections" && (
            <Button
              className="flex items-center gap-xs px-lg py-sm bg-tertiary text-on-tertiary rounded-lg font-bold hover:brightness-110 active:scale-95 transition-all text-body-sm"
              onClick={() => setEnrollBulkOpen(true)}
              type="button"
            >
              <span className="material-symbols-outlined text-[18px]">group_add</span>
              Thêm SV (CSV)
            </Button>
          )}
        </div>
      </section>

      <div className="bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant/50 overflow-hidden">
        <div className="overflow-x-auto">
          {viewMode === "teaching_courses" ? (
            <table className="w-full text-left border-collapse min-w-[960px]">
              <thead>
                <tr className="bg-surface-container-low text-primary font-bold border-b border-outline-variant">
                  <th className="px-md py-md font-label-md">STT</th>
                  <th className="px-md py-md font-label-md">Mã HP</th>
                  <th className="px-md py-md font-label-md">Tên môn học</th>
                  <th className="px-md py-md font-label-md">Giảng viên</th>
                  <th className="px-md py-md font-label-md">Tiêu đề khóa học</th>
                  <th className="px-md py-md font-label-md text-center">Số lớp học phần</th>
                  <th className="px-md py-md font-label-md">Xuất bản</th>
                  <th className="px-md py-md font-label-md text-center">Hành động</th>
                </tr>
              </thead>
              <tbody className="text-on-surface-variant font-body-sm">
                {isLoading ? (
                  <tr>
                    <td className="px-md py-xl text-center" colSpan={8}>
                      Đang tải dữ liệu...
                    </td>
                  </tr>
                ) : teachingCourses.length === 0 ? (
                  <tr>
                    <td className="px-md py-xl text-center" colSpan={8}>
                      {EMPTY_LIST.teachingCourse}
                    </td>
                  </tr>
                ) : (
                  teachingCourses.map((course, index) => (
                    <tr className="hover:bg-surface-container-high transition-colors" key={course.id}>
                      <td className="px-md py-md">{String(start + index).padStart(2, "0")}</td>
                      <td className="px-md py-md font-semibold text-primary">{course.subject_code}</td>
                      <td className="px-md py-md font-medium text-on-surface">{course.subject_name}</td>
                      <td className="px-md py-md">
                        <div className="flex flex-col">
                          <span>{course.lecturer_name}</span>
                          <span className="text-[12px] text-on-surface-variant">{course.lecturer_code}</span>
                        </div>
                      </td>
                      <td className="px-md py-md">{course.title}</td>
                      <td className="px-md py-md text-center">{course.section_count}</td>
                      <td className="px-md py-md">
                        <span
                          className={`px-sm py-xs rounded-full text-[12px] font-bold ${
                            course.is_published
                              ? "bg-tertiary-container/10 text-on-tertiary-container"
                              : "bg-surface-container-highest text-on-surface-variant"
                          }`}
                        >
                          {course.is_published ? "Đã xuất bản" : "Nháp"}
                        </span>
                      </td>
                      <td className="px-md py-md text-center">
                        <div className="flex items-center justify-center gap-sm">
                          <button
                            className="text-secondary hover:scale-110 transition-transform"
                            onClick={() => {
                              setTcFormMode("edit");
                              setSelectedTeachingCourse(course);
                              setTcFormOpen(true);
                            }}
                            title="Chỉnh sửa"
                            type="button"
                          >
                            <span className="material-symbols-outlined">edit</span>
                          </button>
                          <button
                            className="text-error hover:scale-110 transition-transform"
                            onClick={() => void handleDeleteTeachingCourse(course)}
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
          ) : (
            <table className="w-full text-left border-collapse min-w-[960px]">
              <thead>
                <tr className="bg-surface-container-low text-primary font-bold border-b border-outline-variant">
                  <th className="px-md py-md font-label-md">STT</th>
                  <th className="px-md py-md font-label-md">Mã lớp học phần</th>
                  <th className="px-md py-md font-label-md">Tên môn học</th>
                  <th className="px-md py-md font-label-md">Giảng viên</th>
                  <th className="px-md py-md font-label-md text-center">Học kỳ</th>
                  <th className="px-md py-md font-label-md text-center">Số lượng SV</th>
                  <th className="px-md py-md font-label-md">Trạng thái</th>
                  <th className="px-md py-md font-label-md text-center">Hành động</th>
                </tr>
              </thead>
              <tbody className="text-on-surface-variant font-body-sm">
                {isLoading ? (
                  <tr>
                    <td className="px-md py-xl text-center" colSpan={8}>
                      Đang tải dữ liệu...
                    </td>
                  </tr>
                ) : courseSections.length === 0 ? (
                  <tr>
                    <td className="px-md py-xl text-center" colSpan={8}>
                      {EMPTY_LIST.courseSection}
                    </td>
                  </tr>
                ) : (
                  courseSections.map((section, index) => (
                    <tr className="hover:bg-surface-container-high transition-colors" key={section.id}>
                      <td className="px-md py-md">{String(start + index).padStart(2, "0")}</td>
                      <td className="px-md py-md font-semibold text-primary">{section.code}</td>
                      <td className="px-md py-md font-medium text-on-surface">
                        <div className="flex flex-col">
                          <span>{section.subject_name}</span>
                          <span className="text-[12px] text-on-surface-variant">{section.subject_code}</span>
                        </div>
                      </td>
                      <td className="px-md py-md">
                        <div className="flex flex-col">
                          <span>{section.lecturer_name}</span>
                          <span className="text-[12px] text-on-surface-variant">{section.lecturer_code}</span>
                        </div>
                      </td>
                      <td className="px-md py-md text-center">{section.semester_name}</td>
                      <td className="px-md py-md">
                        <div className="flex flex-col gap-xs items-center">
                          <span className="text-label-md font-bold text-on-surface">
                            {section.enrolled_count}/{section.capacity}
                          </span>
                          <div className="w-full max-w-[120px] bg-surface-container-high rounded-full h-1.5 overflow-hidden">
                            <div
                              className="bg-on-tertiary-container h-full"
                              style={{
                                width: `${enrollmentPercent(section.enrolled_count, section.capacity)}%`,
                              }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-md py-md">
                        <span
                          className={`inline-flex items-center px-sm py-xs rounded-full text-[12px] font-bold uppercase ${statusBadgeClass(section.status)}`}
                        >
                          {section.status_label}
                        </span>
                      </td>
                      <td className="px-md py-md text-center">
                        <div className="flex items-center justify-center gap-sm">
                          <button
                            className="text-tertiary hover:scale-110 transition-transform"
                            onClick={() => {
                              setCreditsConfirmSection(section);
                              setCreditsConfirmOpen(true);
                            }}
                            title="Xác nhận tín chỉ"
                            type="button"
                          >
                            <span className="material-symbols-outlined">verified</span>
                          </button>
                          <button
                            className="text-secondary hover:scale-110 transition-transform"
                            onClick={() => {
                              setCsFormMode("edit");
                              setSelectedCourseSection(section);
                              setCsFormOpen(true);
                            }}
                            title="Chỉnh sửa"
                            type="button"
                          >
                            <span className="material-symbols-outlined">edit</span>
                          </button>
                          <button
                            className="text-error hover:scale-110 transition-transform"
                            onClick={() => void handleDeleteCourseSection(section)}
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
          )}
        </div>

        <footer className="p-md bg-surface-container-low flex flex-col sm:flex-row items-center justify-between gap-md">
          <span className="text-body-sm text-on-surface-variant">
            Hiển thị {start} - {end} trong tổng số {count}{" "}
            {viewMode === "teaching_courses" ? "khóa học" : "lớp học phần"}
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

      <TeachingCourseFormModal
        course={selectedTeachingCourse}
        mode={tcFormMode}
        onClose={() => setTcFormOpen(false)}
        onSubmit={handleSaveTeachingCourse}
        open={tcFormOpen}
      />

      <CourseSectionFormModal
        mode={csFormMode}
        onClose={() => setCsFormOpen(false)}
        onSubmit={handleSaveCourseSection}
        open={csFormOpen}
        section={selectedCourseSection}
        semesters={semesters}
      />

      <CourseSectionBulkImportModal
        onClose={() => setCsBulkOpen(false)}
        onImport={handleBulkImportSections}
        open={csBulkOpen}
      />

      <TeachingCourseBulkImportModal
        onClose={() => setTcBulkOpen(false)}
        onImport={handleBulkImportTeachingCourses}
        open={tcBulkOpen}
      />

      <EnrollmentBulkImportModal
        onClose={() => setEnrollBulkOpen(false)}
        onImport={handleBulkImportEnrollments}
        open={enrollBulkOpen}
      />

      <EnrollmentCreditsConfirmModal
        onClose={() => {
          setCreditsConfirmOpen(false);
          setCreditsConfirmSection(null);
        }}
        onError={showError}
        onSuccess={showSuccess}
        open={creditsConfirmOpen}
        section={creditsConfirmSection}
      />

      <ConfirmDialog {...dialogProps} />
      <ToastStack onDismiss={dismiss} toasts={toasts} />
    </>
  );
}
