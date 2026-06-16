"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { ExamModalOverlay } from "@/components/pages/student/ExamModalOverlay";
import { Select } from "@/components/ui/Select";
import { Input } from "@/components/ui/Input";
import { ToastStack } from "@/components/ui/ToastStack";
import { useToast } from "@/hooks/useToast";
import {
  fetchStudentCourseDetail,
  fetchStudentCourses,
  submitStudentCourseFeedback,
} from "@/lib/api/studentCourses";
import { STUDENT_SECTIONS_SUBTITLE } from "@/lib/uiCopy";

const COVER_GRADIENTS = [
  "from-primary/80 to-primary-container",
  "from-secondary/80 to-secondary-container",
  "from-tertiary/80 to-tertiary-container",
  "from-error/60 to-error-container",
];

function coverClass(index: number): string {
  return COVER_GRADIENTS[index % COVER_GRADIENTS.length];
}

function lecturerDisplayName(course: StudentCourseCard): string {
  if (course.lecturer_title) {
    return `${course.lecturer_title} ${course.lecturer_name}`;
  }
  return course.lecturer_name;
}

export function StudentKhoaHocContent() {
  const router = useRouter();
  const { toasts, showSuccess, showError, dismiss } = useToast();

  const [courses, setCourses] = useState<StudentCourseCard[]>([]);
  const [selectedDetail, setSelectedDetail] = useState<StudentCourseDetail | null>(null);
  const [selectedEnrollmentId, setSelectedEnrollmentId] = useState<number | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StudentLearningStatus | "all">("all");
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);

  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackTarget, setFeedbackTarget] = useState<StudentCourseCard | null>(null);
  const [feedbackContent, setFeedbackContent] = useState("");
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);

  const loadCourses = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await fetchStudentCourses({ q: search, status: statusFilter });
      setCourses(data.results);
      if (data.results.length === 0) {
        setSelectedEnrollmentId(null);
        setSelectedDetail(null);
        return;
      }
      const keepCurrent =
        selectedEnrollmentId !== null &&
        data.results.some((course) => course.enrollment_id === selectedEnrollmentId);
      const nextId = keepCurrent ? selectedEnrollmentId : data.results[0].enrollment_id;
      setSelectedEnrollmentId(nextId);
    } catch (err) {
      showError(err instanceof Error ? err.message : "Không thể tải danh sách khóa học.");
    } finally {
      setIsLoading(false);
    }
  }, [search, selectedEnrollmentId, showError, statusFilter]);

  useEffect(() => {
    void loadCourses();
  }, [statusFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!selectedEnrollmentId) {
      setSelectedDetail(null);
      return;
    }
    setIsLoadingDetail(true);
    void fetchStudentCourseDetail(selectedEnrollmentId)
      .then(setSelectedDetail)
      .catch(() => setSelectedDetail(null))
      .finally(() => setIsLoadingDetail(false));
  }, [selectedEnrollmentId]);

  const handleSearch = () => {
    void loadCourses();
  };

  const openFeedback = (course: StudentCourseCard) => {
    setFeedbackTarget(course);
    setFeedbackContent("");
    setFeedbackOpen(true);
  };

  const handleSubmitFeedback = async () => {
    if (!feedbackTarget) return;
    setIsSubmittingFeedback(true);
    try {
      await submitStudentCourseFeedback(feedbackTarget.enrollment_id, feedbackContent.trim());
      showSuccess("Đã gửi góp ý thành công.");
      setFeedbackOpen(false);
      setFeedbackTarget(null);
      setFeedbackContent("");
    } catch (err) {
      showError(err instanceof Error ? err.message : "Không thể gửi góp ý.");
    } finally {
      setIsSubmittingFeedback(false);
    }
  };

  return (
    <div className="page-content">
      <ToastStack toasts={toasts} onDismiss={dismiss} />

      <section className="mb-xl">
        <h1 className="mb-xs font-headline-lg text-headline-lg font-bold text-primary">
          Lớp học phần của tôi
        </h1>
        <p className="font-body-md text-on-surface-variant">
          {STUDENT_SECTIONS_SUBTITLE}.
        </p>
      </section>

      <section className="mb-xxl">
        <div className="mb-lg flex flex-col items-center justify-between gap-md md:flex-row">
          <div className="relative w-full md:w-96">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline">
              search
            </span>
            <Input
              className="py-2 pl-10 text-sm"
              placeholder="Tìm theo tên môn học, giảng viên..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") handleSearch();
              }}
            />
          </div>
          <div className="flex w-full items-center gap-sm md:w-auto">
            <span className="whitespace-nowrap text-sm font-medium text-on-surface-variant">Trạng thái:</span>
            <Select
              variant="filterCompact"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value as StudentLearningStatus | "all")}
            >
              <option value="all">Tất cả</option>
              <option value="in_progress">Đang học</option>
              <option value="completed">Đã hoàn thành</option>
            </Select>
            <Button
              type="button"
              className="rounded-lg border border-outline-variant px-md py-2 text-sm"
              onClick={handleSearch}
            >
              Tìm
            </Button>
          </div>
        </div>

        {isLoading ? (
          <p className="text-on-surface-variant">Đang tải khóa học...</p>
        ) : courses.length === 0 ? (
          <p className="text-on-surface-variant">Bạn chưa có lớp học phần nào.</p>
        ) : (
          <div className="grid grid-cols-1 gap-lg md:grid-cols-2 lg:grid-cols-3">
            {courses.map((course, index) => (
              <CourseCard
                key={course.enrollment_id}
                course={course}
                index={index}
                selected={selectedEnrollmentId === course.enrollment_id}
                onSelect={() => setSelectedEnrollmentId(course.enrollment_id)}
                onStudy={() => router.push(`/hoc-vien/hoc?enrollment_id=${course.enrollment_id}`)}
                onFeedback={() => openFeedback(course)}
              />
            ))}
          </div>
        )}
      </section>

      {selectedDetail && (
        <section className="mt-xxl border-t border-outline-variant pt-xl">
          <div className="mb-lg flex items-center gap-sm">
            <span className="material-symbols-outlined text-[28px] text-primary">info</span>
            <h2 className="font-headline-md font-semibold text-on-surface">Thông tin chi tiết học phần đang chọn</h2>
          </div>

          <div className="rounded-2xl border border-outline-variant bg-surface-container-low p-lg">
            {isLoadingDetail ? (
              <p className="text-on-surface-variant">Đang tải chi tiết...</p>
            ) : (
              <div className="grid grid-cols-1 gap-xl lg:grid-cols-3">
                <div>
                  <h3 className="mb-2 text-lg font-bold text-primary">
                    Lớp học phần: {selectedDetail.section_code}
                  </h3>
                  <div className="flex flex-col gap-3">
                    <InfoRow icon="calendar_today" label="Học kỳ" value={selectedDetail.semester_name} />
                    <InfoRow
                      icon="groups"
                      label="Lớp sinh hoạt"
                      value={selectedDetail.class_name ?? "—"}
                    />
                    <InfoRow icon="menu_book" label="Mã học phần" value={selectedDetail.subject_code} />
                  </div>
                </div>

                <div className="border-l-0 border-outline-variant lg:border-l lg:pl-xl">
                  <h4 className="mb-3 font-bold text-on-surface">Giảng viên hướng dẫn</h4>
                  <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full border border-outline-variant bg-primary-container text-on-primary-container font-bold">
                      {selectedDetail.lecturer_name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-bold">{lecturerDisplayName(selectedDetail)}</p>
                      <p className="text-xs text-on-surface-variant">{selectedDetail.lecturer_email}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <StatBox label="Chương học" value={selectedDetail.chapter_count} />
                    <StatBox label="Videos" value={selectedDetail.video_count} />
                    <StatBox label="PDF/Docs" value={selectedDetail.document_count} />
                    <StatBox label="Bài kiểm tra" value={selectedDetail.quiz_count} />
                  </div>
                </div>

                <div className="flex flex-col justify-center border-l-0 border-outline-variant lg:border-l lg:pl-xl">
                  <div className="relative overflow-hidden rounded-xl border border-primary/20 bg-surface-container-lowest p-md shadow-sm">
                    <p className="mb-1 text-xs font-bold uppercase tracking-widest text-on-surface-variant">
                      Trạng thái kết quả
                    </p>
                    <div className="mb-2 flex items-baseline gap-2">
                      <span className="text-3xl font-bold text-primary">
                        {selectedDetail.final_grade ?? "—"}
                      </span>
                      <span className="text-sm text-on-surface-variant">/ 10.0</span>
                    </div>
                    <span className="rounded-full border border-green-200 bg-green-100 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-green-700">
                      {selectedDetail.pass_status_label}
                    </span>
                  </div>
                  <Link
                    href={`/hoc-vien/hoc?enrollment_id=${selectedDetail.enrollment_id}`}
                    className="mt-md w-full rounded-lg border border-primary py-2 text-center text-sm font-bold text-primary transition-all hover:bg-primary/5"
                  >
                    Vào học ngay
                  </Link>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {feedbackOpen && feedbackTarget && (
        <ExamModalOverlay padded={false} panelClassName="overflow-hidden" onBackdropClick={() => setFeedbackOpen(false)}>
          <div className="px-xl pb-md pt-xl">
            <div className="flex items-center justify-between">
              <h2 className="font-headline-md text-headline-md text-primary">Gửi góp ý về học phần</h2>
              <button
                type="button"
                className="rounded-full p-xs transition-colors hover:bg-surface-container-high"
                onClick={() => setFeedbackOpen(false)}
              >
                <span className="material-symbols-outlined text-on-surface-variant">close</span>
              </button>
            </div>
            <p className="mt-sm font-body-md text-on-surface-variant">
              {feedbackTarget.subject_name} — {feedbackTarget.section_code}
            </p>
          </div>

          <div className="space-y-lg px-xl pb-xl">
            <div className="space-y-xs">
              <label className="font-label-md text-label-md font-semibold text-primary" htmlFor="feedback">
                Nội dung góp ý
              </label>
              <textarea
                id="feedback"
                className="w-full resize-none rounded-xl border border-outline-variant bg-surface-container-low p-md font-body-md text-on-surface placeholder:text-on-surface-variant/50 focus:border-primary focus:ring-2 focus:ring-primary"
                maxLength={1000}
                placeholder="Nhập nội dung góp ý tại đây..."
                rows={6}
                value={feedbackContent}
                onChange={(event) => setFeedbackContent(event.target.value)}
              />
              <p className="text-right text-[12px] text-on-surface-variant">
                {feedbackContent.length} / 1000
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-md bg-surface-container-low px-xl py-lg">
            <Button
              type="button"
              className="rounded-xl px-xl py-md font-label-md text-primary hover:bg-surface-container-high"
              onClick={() => setFeedbackOpen(false)}
            >
              Hủy
            </Button>
            <Button
              type="button"
              className="flex items-center gap-xs rounded-xl bg-primary px-xl py-md font-label-md text-on-primary shadow-lg disabled:opacity-50"
              disabled={isSubmittingFeedback || !feedbackContent.trim()}
              onClick={() => void handleSubmitFeedback()}
            >
              <span className="material-symbols-outlined text-[18px]">send</span>
              {isSubmittingFeedback ? "Đang gửi..." : "Gửi góp ý"}
            </Button>
          </div>
        </ExamModalOverlay>
      )}
    </div>
  );
}

function CourseCard({
  course,
  index,
  selected,
  onSelect,
  onStudy,
  onFeedback,
}: {
  course: StudentCourseCard;
  index: number;
  selected: boolean;
  onSelect: () => void;
  onStudy: () => void;
  onFeedback: () => void;
}) {
  return (
    <article
      className={`flex flex-col overflow-hidden rounded-xl border bg-surface-container-lowest transition-shadow hover:shadow-md ${
        selected ? "border-primary ring-2 ring-primary/20" : "border-outline-variant/50"
      }`}
      onClick={onSelect}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") onSelect();
      }}
      role="button"
      tabIndex={0}
    >
      <div className={`relative h-44 bg-gradient-to-br ${coverClass(index)}`}>
        <div className="absolute inset-0 flex items-end p-md">
          <h3 className="font-headline-sm font-bold text-white drop-shadow">{course.subject_name}</h3>
        </div>
        <div className="absolute left-3 top-3">
          <span className="rounded bg-black/40 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
            {course.faculty_label}
          </span>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-md">
        <p className="mb-4 flex items-center gap-1 text-sm text-on-surface-variant">
          <span className="material-symbols-outlined text-[16px]">person</span>
          {lecturerDisplayName(course)}
        </p>
        <div className="mt-auto">
          <div className="mb-1 flex items-center justify-between text-xs font-bold text-green-600">
            <span>Tiến độ hoàn thành</span>
            <span>{course.progress_percent}%</span>
          </div>
          <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-surface-container">
            <div
              className="h-full rounded-full bg-green-500"
              style={{ width: `${course.progress_percent}%` }}
            />
          </div>
          <div className="flex w-full gap-2">
            {course.is_completed ? (
              <button
                type="button"
                className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-primary-container py-2.5 text-sm font-bold text-on-primary-container transition-all hover:opacity-90"
                onClick={(event) => {
                  event.stopPropagation();
                  onStudy();
                }}
              >
                <span className="material-symbols-outlined text-[18px]">check_circle</span>
                Đã hoàn thành
              </button>
            ) : (
              <button
                type="button"
                className="flex-1 rounded-lg bg-primary py-2.5 text-sm font-bold text-on-primary transition-all hover:bg-primary-container active:scale-95"
                onClick={(event) => {
                  event.stopPropagation();
                  onStudy();
                }}
              >
                Vào học ngay
              </button>
            )}
            <button
              type="button"
              className="flex items-center justify-center gap-1 rounded-lg border border-primary px-3 py-2.5 text-sm font-bold text-primary transition-all hover:bg-primary/5"
              onClick={(event) => {
                event.stopPropagation();
                onFeedback();
              }}
            >
              <span className="material-symbols-outlined text-[18px]">feedback</span>
              Góp ý
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

function InfoRow({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-full border border-outline-variant bg-surface-container-lowest text-primary">
        <span className="material-symbols-outlined">{icon}</span>
      </div>
      <div>
        <p className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">{label}</p>
        <p className="text-sm font-medium">{value}</p>
      </div>
    </div>
  );
}

function StatBox({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-outline-variant bg-surface-container-lowest p-2 text-center">
      <p className="text-xl font-bold text-primary">{value}</p>
      <p className="text-[10px] text-on-surface-variant">{label}</p>
    </div>
  );
}
