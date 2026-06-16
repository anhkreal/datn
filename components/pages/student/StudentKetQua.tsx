"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { ToastStack } from "@/components/ui/ToastStack";
import { QuizAttemptDetailModal } from "@/components/pages/student/QuizAttemptDetailModal";
import { useToast } from "@/hooks/useToast";
import { fetchStudentResults } from "@/lib/api/studentResults";
import { exportStudentTranscriptCsv } from "@/lib/api/studentTranscript";
import type {
  StudentCourseResult,
  StudentQuizColumn,
  StudentQuizAttemptRow,
  StudentResultsResponse,
} from "@/lib/api/studentResults.types";

function statusBadgeClass(status: StudentCourseResult["learning_status"]): string {
  switch (status) {
    case "completed":
      return "bg-emerald-100 text-emerald-800";
    case "on_track":
      return "bg-emerald-100 text-emerald-800";
    default:
      return "bg-amber-100 text-amber-800";
  }
}

function attemptStatusClass(status: string): string {
  if (status === "submitted" || status === "auto_submitted") {
    return "bg-emerald-100 text-emerald-800";
  }
  if (status === "in_progress") {
    return "bg-amber-100 text-amber-800";
  }
  return "bg-surface-container-high text-on-surface-variant";
}

function quizScoreByIndex(course: StudentCourseResult, index: number): StudentCourseResult["quiz_scores"][number] | null {
  return course.quiz_scores.find((item) => item.index === index) ?? null;
}

export function StudentKetQuaContent() {
  const { toasts, showError, dismiss } = useToast();
  const [data, setData] = useState<StudentResultsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [courseFilter, setCourseFilter] = useState<number | "all">("all");
  const [selectedAttemptId, setSelectedAttemptId] = useState<number | null>(null);
  const [isExportingTranscript, setIsExportingTranscript] = useState(false);

  const loadResults = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetchStudentResults(
        courseFilter === "all" ? {} : { enrollment_id: courseFilter },
      );
      setData(response);
    } catch (err) {
      showError(err instanceof Error ? err.message : "Không thể tải kết quả học tập.");
    } finally {
      setIsLoading(false);
    }
  }, [courseFilter, showError]);

  useEffect(() => {
    void loadResults();
  }, [loadResults]);

  const allCourses = useMemo(() => {
    if (!data) return [];
    return data.courses;
  }, [data]);

  const quizColumns: StudentQuizColumn[] = data?.quiz_columns ?? [];
  const quizAttempts: StudentQuizAttemptRow[] = data?.quiz_attempts ?? [];

  const handlePrint = () => {
    window.print();
  };

  const handleExportTranscript = async () => {
    setIsExportingTranscript(true);
    try {
      await exportStudentTranscriptCsv();
    } catch (err) {
      showError(err instanceof Error ? err.message : "Không thể xuất bảng điểm.");
    } finally {
      setIsExportingTranscript(false);
    }
  };

  return (
    <div className="page-content print:bg-white">
      <ToastStack toasts={toasts} onDismiss={dismiss} />

      <section className="mb-xxl">
        <h1 className="mb-sm font-headline-lg text-headline-lg font-bold tracking-tight text-primary">
          Kết quả học tập
        </h1>
        <p className="max-w-4xl font-body-md text-body-md text-on-surface-variant">
          Điểm và tiến độ theo lớp học phần.
        </p>
        {data && (
          <div className="mt-md flex flex-wrap gap-md text-sm text-on-surface-variant">
            <span>
              Số môn: <strong className="text-primary">{data.summary.total_courses}</strong>
            </span>
            <span>
              Tiến độ TB: <strong className="text-primary">{data.summary.average_progress}%</strong>
            </span>
            {data.summary.average_final_grade && (
              <span>
                Điểm tổng kết TB:{" "}
                <strong className="text-primary">{data.summary.average_final_grade}</strong>
              </span>
            )}
          </div>
        )}
      </section>

      {isLoading ? (
        <p className="text-on-surface-variant">Đang tải kết quả học tập...</p>
      ) : !data || data.courses.length === 0 ? (
        <p className="text-on-surface-variant">Bạn chưa có dữ liệu kết quả học tập.</p>
      ) : (
        <>
          <section className="mb-xxl">
            <div className="mb-lg flex items-center justify-between">
              <div className="flex items-center gap-sm">
                <span className="material-symbols-outlined text-primary">assignment_turned_in</span>
                <h2 className="font-headline-sm text-headline-sm font-semibold text-primary">
                  1. Điểm số các lớp học phần đang tham gia
                </h2>
              </div>
              <Button
                type="button"
                className="flex items-center gap-xs rounded-lg bg-secondary px-md py-2 font-label-md text-label-md text-on-secondary shadow-sm transition-colors hover:bg-primary print:hidden"
                onClick={handlePrint}
              >
                <span className="material-symbols-outlined text-sm">download</span>
                Tải bảng điểm (PDF)
              </Button>
              <Button
                type="button"
                className="flex items-center gap-xs rounded-lg border border-outline-variant px-md py-2 font-label-md text-label-md print:hidden"
                disabled={isExportingTranscript}
                onClick={() => void handleExportTranscript()}
              >
                <span className="material-symbols-outlined text-sm">table</span>
                {isExportingTranscript ? "Đang xuất..." : "Xuất CSV tích lũy"}
              </Button>
            </div>

            <div className="overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[960px] border-collapse text-left">
                  <thead className="bg-surface-container font-label-md text-label-md text-on-surface-variant">
                    <tr>
                      <th className="border-b border-outline-variant px-md py-4 font-semibold">STT</th>
                      <th className="border-b border-outline-variant px-md py-4 font-semibold">Mã học phần</th>
                      <th className="border-b border-outline-variant px-md py-4 font-semibold">
                        Tên môn học / Lớp học phần
                      </th>
                      <th className="border-b border-outline-variant px-md py-4 font-semibold">
                        Tiến độ học (%)
                      </th>
                      {quizColumns.map((column) => (
                        <th
                          key={column.code}
                          className="border-b border-outline-variant px-md py-4 text-center font-semibold"
                          title={column.name}
                        >
                          {column.name}
                        </th>
                      ))}
                      <th className="border-b border-outline-variant px-md py-4 text-center font-semibold">
                        Tổng kết
                      </th>
                      <th className="border-b border-outline-variant px-md py-4 font-semibold">
                        Trạng thái
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant">
                    {data.courses.map((course, index) => (
                      <tr key={course.enrollment_id} className="group transition-colors hover:bg-surface-container-low">
                        <td className="px-md py-md text-body-sm">{String(index + 1).padStart(2, "0")}</td>
                        <td className="px-md py-md text-body-sm font-medium">{course.section_code}</td>
                        <td className="px-md py-md text-body-sm">
                          <p className="font-semibold text-primary">{course.display_name}</p>
                          <p className="text-xs text-on-surface-variant">{course.semester_name}</p>
                        </td>
                        <td className="px-md py-md">
                          <div className="flex items-center gap-base">
                            <div className="h-2 w-24 overflow-hidden rounded-full bg-outline-variant">
                              <div
                                className="h-full bg-tertiary-fixed-dim"
                                style={{ width: `${course.progress_percent}%` }}
                              />
                            </div>
                            <span className="font-label-md font-bold text-tertiary-container">
                              {course.progress_percent}%
                            </span>
                          </div>
                        </td>
                        {quizColumns.map((column) => {
                          const quizScore = quizScoreByIndex(course, column.index);
                          return (
                            <td
                              key={`${course.enrollment_id}-${column.code}`}
                              className="px-md py-md text-center text-body-sm font-medium"
                              title={
                                quizScore?.weight
                                  ? `${quizScore.quiz_title ?? column.name} (trọng số ${quizScore.weight})`
                                  : quizScore?.quiz_title ?? undefined
                              }
                            >
                              {quizScore?.score ?? "—"}
                            </td>
                          );
                        })}
                        <td className="px-md py-md text-center text-body-sm font-bold text-primary">
                          {course.final_grade ?? "—"}
                        </td>
                        <td className="px-md py-md">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${statusBadgeClass(course.learning_status)}`}
                          >
                            {course.learning_status_label}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            {quizColumns.length > 0 && (
              <p className="mt-sm text-xs text-on-surface-variant">
                Hover vào ô điểm để xem tên Quiz và trọng số (nếu đã cấu hình).
              </p>
            )}
          </section>

          <section className="mb-xxl">
            <div className="mb-lg flex flex-col justify-between gap-md md:flex-row md:items-center">
              <div className="flex items-center gap-sm">
                <span className="material-symbols-outlined text-primary">history_edu</span>
                <h2 className="font-headline-sm text-headline-sm font-semibold text-primary">
                  2. Nhật ký làm bài kiểm tra trực tuyến (Quiz)
                </h2>
              </div>
              <div className="flex items-center gap-sm print:hidden">
                <label className="font-label-md text-label-md text-on-surface-variant" htmlFor="course-filter">
                  Lọc theo:
                </label>
                <Select
                  id="course-filter"
                  variant="filterWide"
                  className="bg-surface-container-lowest"
                  value={courseFilter === "all" ? "all" : String(courseFilter)}
                  onChange={(event) => {
                    const value = event.target.value;
                    setCourseFilter(value === "all" ? "all" : Number(value));
                  }}
                >
                  <option value="all">Tất cả môn học</option>
                  {allCourses.map((course) => (
                    <option key={course.enrollment_id} value={course.enrollment_id}>
                      {course.subject_name}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest shadow-sm">
              {quizAttempts.length === 0 ? (
                <p className="p-lg text-on-surface-variant">Chưa có bài kiểm tra nào.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[900px] border-collapse text-left">
                    <thead className="bg-surface-container font-label-md text-label-md text-on-surface-variant">
                      <tr>
                        <th className="border-b border-outline-variant px-md py-4 font-semibold">STT</th>
                        <th className="border-b border-outline-variant px-md py-4 font-semibold">
                          Tên bài kiểm tra
                        </th>
                        <th className="border-b border-outline-variant px-md py-4 font-semibold">
                          Môn học
                        </th>
                        <th className="border-b border-outline-variant px-md py-4 font-semibold">
                          Thời gian nộp bài
                        </th>
                        <th className="border-b border-outline-variant px-md py-4 font-semibold">
                          Trạng thái phiên
                        </th>
                        <th className="border-b border-outline-variant px-md py-4 font-semibold">Điểm số</th>
                        <th className="border-b border-outline-variant px-md py-4 font-semibold">Chi tiết</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant">
                      {quizAttempts.map((attempt, index) => (
                        <tr key={attempt.id} className="transition-colors hover:bg-surface-container-low">
                          <td className="px-md py-md text-body-sm">{String(index + 1).padStart(2, "0")}</td>
                          <td className="px-md py-md text-body-sm font-semibold text-primary">
                            {attempt.quiz_title}
                          </td>
                          <td className="px-md py-md text-body-sm text-on-surface-variant">
                            {attempt.subject_name}
                          </td>
                          <td className="px-md py-md text-body-sm text-on-surface-variant">
                            {attempt.submitted_at_label ?? "—"}
                          </td>
                          <td className="px-md py-md">
                            <span
                              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${attemptStatusClass(attempt.status)}`}
                            >
                              <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-current opacity-70" />
                              {attempt.status_label}
                            </span>
                          </td>
                          <td className="px-md py-md text-body-md font-bold text-primary">
                            {attempt.score_label ?? "—"}
                          </td>
                          <td className="px-md py-md">
                            <button
                              type="button"
                              className="inline-flex items-center gap-xs text-body-sm font-semibold text-secondary transition-colors hover:text-primary"
                              onClick={() => setSelectedAttemptId(attempt.id)}
                            >
                              <span className="material-symbols-outlined text-sm">open_in_new</span>
                              Xem chi tiết
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        </>
      )}

      <footer className="mt-xl flex justify-center border-t border-outline-variant py-lg print:hidden">
        <Link
          href={data?.report_url ?? "/hoc-vien/khoa-hoc"}
          className="group inline-flex items-center gap-xs font-medium text-primary transition-all hover:text-secondary-fixed-dim hover:underline"
        >
          <span className="material-symbols-outlined text-md transition-transform group-hover:-translate-y-1">
            report_problem
          </span>
          Phát hiện sai sót trong điểm số hoặc câu hỏi thi?{" "}
          <span className="ml-1 font-bold text-secondary group-hover:text-primary">
            Báo cáo lên Giảng viên tại đây
          </span>
        </Link>
      </footer>

      <QuizAttemptDetailModal
        attemptId={selectedAttemptId}
        onClose={() => setSelectedAttemptId(null)}
      />
    </div>
  );
}
