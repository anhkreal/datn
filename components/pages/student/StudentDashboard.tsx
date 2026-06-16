"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { ToastStack } from "@/components/ui/ToastStack";
import { useToast } from "@/hooks/useToast";
import { fetchStudentDashboard } from "@/lib/api/studentDashboard";
import type {
  StudentDashboardCourse,
  StudentDashboardExam,
  StudentDashboardResponse,
} from "@/lib/api/studentDashboard.types";

const COVER_GRADIENTS = [
  "from-primary/80 to-primary-container",
  "from-secondary/80 to-secondary-container",
  "from-tertiary/80 to-tertiary-container",
];

function coverClass(index: number): string {
  return COVER_GRADIENTS[index % COVER_GRADIENTS.length];
}

function lecturerDisplayName(course: StudentDashboardCourse): string {
  if (course.lecturer_title) {
    return `${course.lecturer_title} ${course.lecturer_name}`;
  }
  return course.lecturer_name;
}

function SummaryCard({
  label,
  value,
  icon,
  tone,
}: {
  label: string;
  value: number;
  icon: string;
  tone: "primary" | "secondary" | "tertiary";
}) {
  const borderClass = {
    primary: "border-primary",
    secondary: "border-secondary",
    tertiary: "border-tertiary-fixed-dim",
  }[tone];
  const iconWrapClass = {
    primary: "bg-primary-fixed text-primary",
    secondary: "bg-secondary-fixed text-secondary",
    tertiary: "bg-tertiary-fixed text-tertiary",
  }[tone];
  const valueClass = {
    primary: "text-primary",
    secondary: "text-secondary",
    tertiary: "text-tertiary",
  }[tone];

  return (
    <div className={`tonal-card flex items-center gap-lg rounded-xl border-l-[6px] p-lg ${borderClass}`}>
      <div className={`flex h-14 w-14 items-center justify-center rounded-full ${iconWrapClass}`}>
        <span className="material-symbols-outlined text-[32px]">{icon}</span>
      </div>
      <div>
        <p className="font-label-md text-on-surface-variant">{label}</p>
        <p className={`font-display-lg text-display-lg leading-none ${valueClass}`}>
          {String(value).padStart(2, "0")}
        </p>
      </div>
    </div>
  );
}

function ExamRow({ exam }: { exam: StudentDashboardExam }) {
  const daysLabel =
    exam.days_until === 0
      ? "Hôm nay"
      : exam.days_until != null && exam.days_until > 0
        ? `Còn ${exam.days_until} ngày`
        : null;

  return (
    <div className="flex flex-col gap-xs rounded-lg border border-outline-variant/40 bg-surface-container-low p-md sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-label-md font-semibold text-primary">
          {exam.subject_code} — {exam.quiz_title}
        </p>
        <p className="text-body-sm text-on-surface-variant">
          {exam.exam_date_label ?? "Chưa có ngày thi"}
          {exam.exam_room ? ` · Phòng ${exam.exam_room}` : ""}
        </p>
      </div>
      <div className="flex items-center gap-sm">
        {daysLabel && (
          <span className="rounded-full bg-amber-100 px-sm py-0.5 text-xs font-semibold text-amber-800">
            {daysLabel}
          </span>
        )}
        <Link
          className="rounded-lg bg-primary px-md py-xs text-xs font-bold text-on-primary hover:bg-primary-container"
          href={exam.prepare_url}
        >
          Chuẩn bị
        </Link>
      </div>
    </div>
  );
}

export function StudentDashboardContent() {
  const router = useRouter();
  const { toasts, showError, dismiss } = useToast();
  const [dashboard, setDashboard] = useState<StudentDashboardResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      setIsLoading(true);
      setLoadError(null);
      try {
        const data = await fetchStudentDashboard();
        if (!cancelled) {
          setDashboard(data);
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : "Không thể tải tổng quan.";
        if (!cancelled) {
          setLoadError(message);
          showError(message);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadDashboard();

    return () => {
      cancelled = true;
    };
  }, [showError]);

  const summary = dashboard?.summary;
  const courses = dashboard?.in_progress_courses ?? [];
  const exams = dashboard?.upcoming_exams ?? [];

  return (
    <div className="page-content flex flex-col gap-xl">
      <ToastStack toasts={toasts} onDismiss={dismiss} />

      <section className="flex flex-col gap-xs">
        <div className="flex flex-col justify-between gap-md md:flex-row md:items-center">
          <h1 className="font-headline-lg text-headline-lg tracking-tight text-primary">
            Xin chào, {dashboard?.welcome.full_name || "..."}
          </h1>
          {dashboard?.semester && (
            <div className="flex items-center gap-sm text-body-sm text-on-surface-variant">
              <span>{dashboard.semester.label}</span>
              <span className="material-symbols-outlined text-primary">calendar_month</span>
            </div>
          )}
        </div>
        {dashboard?.welcome.quote && (
          <p className="mt-xs border-l-4 border-secondary-container pl-md font-body-lg text-on-surface-variant">
            {dashboard.welcome.quote}
          </p>
        )}
      </section>

      {summary && (
        <section className="grid grid-cols-1 gap-lg md:grid-cols-3">
          <SummaryCard
            label="Học phần đang học"
            value={summary.active_courses}
            icon="menu_book"
            tone="primary"
          />
          <SummaryCard
            label="Bài đã xem xong"
            value={summary.completed_lessons}
            icon="task_alt"
            tone="secondary"
          />
          <SummaryCard
            label="Học phần hoàn thành"
            value={summary.completed_courses}
            icon="workspace_premium"
            tone="tertiary"
          />
        </section>
      )}

      {loadError && (
        <div className="rounded-xl border border-error/30 bg-error-container/20 px-lg py-md text-body-sm text-on-surface">
          <p className="font-semibold text-error">Không tải được dữ liệu tổng quan</p>
          <p className="mt-xs">{loadError}</p>
          <p className="mt-sm text-xs text-on-surface-variant">
            Kiểm tra backend đang chạy ở port 8000 và đã chạy{" "}
            <code className="rounded bg-surface-container-high px-1">python manage.py migrate</code>.
          </p>
        </div>
      )}

      {summary && summary.unread_notifications_count > 0 && (
        <div className="flex items-center gap-md rounded-xl border border-primary/20 bg-primary-fixed/20 px-lg py-md">
          <span className="material-symbols-outlined text-primary">notifications_active</span>
          <p className="flex-1 text-body-sm text-on-surface">
            Bạn có <strong>{summary.unread_notifications_count}</strong> thông báo chưa đọc (phản hồi báo cáo, nhắc nhở từ giảng viên).
          </p>
          <span className="text-xs text-on-surface-variant">Nhấn biểu tượng chuông trên thanh điều hướng</span>
        </div>
      )}

      <section>
        <div className="mb-lg flex flex-col justify-between gap-md md:flex-row md:items-center">
          <h2 className="font-headline-md text-headline-md text-on-surface">Các học phần đang diễn ra</h2>
          <Link
            className="inline-flex items-center gap-xs text-sm font-medium text-primary hover:underline"
            href="/hoc-vien/khoa-hoc"
          >
            Xem tất cả
            <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </Link>
        </div>

        {isLoading && (
          <p className="text-body-sm text-on-surface-variant">Đang tải khóa học...</p>
        )}

        {!isLoading && courses.length === 0 && (
          <div className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-xl text-center">
            <p className="text-on-surface-variant">Bạn chưa có học phần đang học.</p>
            <Button className="mt-md" onClick={() => router.push("/hoc-vien/khoa-hoc")}>
              Xem khóa học
            </Button>
          </div>
        )}

        <div className="grid grid-cols-1 gap-xl md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course, index) => (
            <article
              key={course.enrollment_id}
              className="tonal-card group flex flex-col overflow-hidden rounded-xl"
            >
              <div className={`relative flex h-40 items-end overflow-hidden bg-gradient-to-br p-lg ${coverClass(index)}`}>
                <span className="rounded bg-primary/90 px-sm py-1 text-[10px] font-bold uppercase tracking-widest text-white">
                  {course.faculty_label}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-lg">
                <h3 className="mb-xs font-headline-sm text-headline-sm text-primary transition-colors group-hover:text-secondary">
                  {course.subject_name}
                </h3>
                <p className="mb-md flex items-center gap-xs text-body-sm text-on-surface-variant">
                  <span className="material-symbols-outlined text-[16px]">person</span>
                  {lecturerDisplayName(course)}
                </p>
                <div className="mt-auto">
                  <div className="mb-xs flex items-center justify-between">
                    <span className="font-label-md text-primary">Tiến độ</span>
                    <span className="font-label-md font-bold text-primary">{course.progress_percent}%</span>
                  </div>
                  <div className="mb-lg h-2 w-full overflow-hidden rounded-full bg-surface-container">
                    <div
                      className="h-full bg-secondary transition-all duration-1000"
                      style={{ width: `${course.progress_percent}%` }}
                    />
                  </div>
                  <Button
                    className="w-full py-sm font-bold"
                    onClick={() => router.push(course.study_url)}
                  >
                    Tiếp tục học
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {exams.length > 0 && (
        <section>
          <div className="mb-lg flex items-center justify-between">
            <h2 className="font-headline-md text-headline-md text-on-surface">Lịch thi sắp tới</h2>
            <Link className="text-sm font-medium text-primary hover:underline" href="/hoc-vien/lich-thi">
              Xem lịch thi
            </Link>
          </div>
          <div className="flex flex-col gap-sm">
            {exams.map((exam) => (
              <ExamRow key={`${exam.enrollment_id}-${exam.quiz_id}`} exam={exam} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
