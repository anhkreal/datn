"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { ToastStack } from "@/components/ui/ToastStack";
import { useToast } from "@/hooks/useToast";
import { fetchStudentExamSchedules } from "@/lib/api/studentExamSchedule";
import type { StudentExamScheduleItem } from "@/lib/api/studentExamSchedule.types";

const WEEKDAY_LABELS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

function monthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function formatMonthTitle(date: Date): string {
  return `Tháng ${date.getMonth() + 1}, ${date.getFullYear()}`;
}

function formatShortDate(value: string): string {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return `${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function buildCalendarCells(viewDate: Date): Array<{ date: Date; inMonth: boolean }> {
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);

  const startOffset = (firstDay.getDay() + 6) % 7;
  const cells: Array<{ date: Date; inMonth: boolean }> = [];

  for (let index = startOffset; index > 0; index -= 1) {
    const date = new Date(year, month, 1 - index);
    cells.push({ date, inMonth: false });
  }

  for (let day = 1; day <= lastDay.getDate(); day += 1) {
    cells.push({ date: new Date(year, month, day), inMonth: true });
  }

  while (cells.length % 7 !== 0) {
    const nextDay = lastDay.getDate() + (cells.length - (startOffset + lastDay.getDate())) + 1;
    cells.push({ date: new Date(year, month, nextDay), inMonth: false });
  }

  return cells;
}

function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function dateIso(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function StudentLichThiContent() {
  const { toasts, showError, dismiss } = useToast();
  const [viewDate, setViewDate] = useState(() => new Date());
  const [monthExams, setMonthExams] = useState<StudentExamScheduleItem[]>([]);
  const [upcomingExams, setUpcomingExams] = useState<StudentExamScheduleItem[]>([]);
  const [summary, setSummary] = useState<{ upcoming_count: number; current_semester: string | null } | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [hoveredDate, setHoveredDate] = useState<string | null>(null);

  const loadSchedules = useCallback(async () => {
    setIsLoading(true);
    try {
      const [monthData, upcomingData] = await Promise.all([
        fetchStudentExamSchedules({ month: monthKey(viewDate), include_past: true }),
        fetchStudentExamSchedules({ include_past: false }),
      ]);
      setMonthExams(monthData.results);
      setUpcomingExams(upcomingData.results);
      setSummary({
        upcoming_count: upcomingData.summary.upcoming_count,
        current_semester: upcomingData.summary.current_semester,
      });
    } catch (err) {
      showError(err instanceof Error ? err.message : "Không thể tải lịch thi.");
    } finally {
      setIsLoading(false);
    }
  }, [showError, viewDate]);

  useEffect(() => {
    void loadSchedules();
  }, [loadSchedules]);

  const examsByDate = useMemo(() => {
    const map = new Map<string, StudentExamScheduleItem[]>();
    monthExams.forEach((exam) => {
      const dates = exam.calendar_dates?.length ? exam.calendar_dates : [exam.exam_date];
      dates.forEach((dateKey) => {
        const bucket = map.get(dateKey) ?? [];
        if (!bucket.some((item) => item.id === exam.id)) {
          bucket.push(exam);
        }
        map.set(dateKey, bucket);
      });
    });
    return map;
  }, [monthExams]);

  const calendarCells = useMemo(() => buildCalendarCells(viewDate), [viewDate]);
  const today = new Date();

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="page-content print:bg-white">
      <ToastStack toasts={toasts} onDismiss={dismiss} />

      <div className="page-inner">
        <div className="mb-xl">
          <h1 className="font-headline-lg text-headline-lg tracking-tight text-primary">
            Lịch thi
          </h1>
          <p className="mt-xs font-body-md text-on-surface-variant">
            Lịch thi các môn bạn đang học
            {summary?.current_semester ? ` (${summary.current_semester})` : " trong kỳ này"}.
          </p>
        </div>

        {isLoading ? (
          <p className="text-on-surface-variant">Đang tải lịch thi...</p>
        ) : (
          <div className="grid grid-cols-1 gap-xl xl:grid-cols-3">
            <div className="space-y-lg xl:col-span-2">
              <div className="relative overflow-hidden rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-lg shadow-sm">
                <div className="mb-xl flex items-center justify-between">
                  <h3 className="flex items-center gap-sm font-headline-sm text-headline-sm text-primary">
                    {formatMonthTitle(viewDate)}
                  </h3>
                  <div className="flex gap-sm print:hidden">
                    <button
                      type="button"
                      className="rounded-lg border border-outline-variant p-2 transition-colors hover:bg-surface-container-low"
                      onClick={() =>
                        setViewDate((current) => new Date(current.getFullYear(), current.getMonth() - 1, 1))
                      }
                    >
                      <span className="material-symbols-outlined">chevron_left</span>
                    </button>
                    <button
                      type="button"
                      className="rounded-lg border border-outline-variant px-3 py-2 text-sm transition-colors hover:bg-surface-container-low"
                      onClick={() => setViewDate(new Date())}
                    >
                      Hôm nay
                    </button>
                    <button
                      type="button"
                      className="rounded-lg border border-outline-variant p-2 transition-colors hover:bg-surface-container-low"
                      onClick={() =>
                        setViewDate((current) => new Date(current.getFullYear(), current.getMonth() + 1, 1))
                      }
                    >
                      <span className="material-symbols-outlined">chevron_right</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-7 border-l border-t border-outline-variant/20">
                  {WEEKDAY_LABELS.map((label, index) => (
                    <div
                      key={label}
                      className={`border-b border-r border-outline-variant/20 bg-surface-container-low p-3 text-center font-label-md font-bold text-label-md ${
                        index === 5 ? "text-secondary" : index === 6 ? "text-error" : "text-on-surface-variant"
                      }`}
                    >
                      {label}
                    </div>
                  ))}

                  {calendarCells.map(({ date, inMonth }) => {
                    const iso = dateIso(date);
                    const dayExams = examsByDate.get(iso) ?? [];
                    const hasExam = dayExams.length > 0;
                    const isToday = isSameDay(date, today);
                    const isHovered = hoveredDate === iso;

                    return (
                      <div
                        key={iso + (inMonth ? "" : "-out")}
                        className={`relative h-24 border-b border-r border-outline-variant/20 p-2 ${
                          inMonth ? "text-label-md" : "text-label-md opacity-30"
                        }`}
                        onMouseEnter={() => hasExam && setHoveredDate(iso)}
                        onMouseLeave={() => setHoveredDate(null)}
                      >
                        {hasExam ? (
                          <div className="group flex h-full cursor-pointer flex-col items-center justify-center">
                            <span
                              className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border font-bold ${
                                isToday
                                  ? "border-primary bg-primary text-on-primary"
                                  : "border-secondary-fixed bg-secondary-fixed/40 text-on-surface"
                              }`}
                            >
                              {date.getDate()}
                            </span>
                            {dayExams.length > 1 && (
                              <span className="mt-1 text-[10px] font-medium text-primary">
                                {dayExams.length} kỳ thi
                              </span>
                            )}

                            <div
                              className={`pointer-events-none absolute bottom-full left-1/2 z-50 mb-3 w-[min(13rem,calc(100vw-2rem))] max-w-[calc(100vw-1rem)] -translate-x-1/2 rounded-xl bg-primary p-sm shadow-xl transition-all duration-200 ${
                                isHovered ? "visible translate-y-0 opacity-100" : "invisible translate-y-2 opacity-0"
                              }`}
                            >
                              {dayExams.map((exam) => (
                                <div key={exam.id} className="mb-xs last:mb-0">
                                  <p className="text-[12px] font-bold text-white">{exam.subject_name}</p>
                                  {exam.time_label && (
                                    <div className="flex items-center gap-xs text-[10px] text-white/80">
                                      <span className="material-symbols-outlined text-sm">schedule</span>
                                      {exam.time_label}
                                    </div>
                                  )}
                                  {exam.room_label && (
                                    <div className="flex items-center gap-xs text-[10px] text-white/80">
                                      <span className="material-symbols-outlined text-sm">location_on</span>
                                      {exam.room_label}
                                    </div>
                                  )}
                                </div>
                              ))}
                              <div className="absolute left-1/2 top-full -translate-x-1/2 border-8 border-transparent border-t-primary" />
                            </div>
                          </div>
                        ) : (
                          <div className="flex h-full items-start">
                            <span
                              className={`font-medium ${isToday ? "rounded-full bg-surface-container-high px-2 py-0.5 text-primary" : ""}`}
                            >
                              {date.getDate()}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="mt-lg flex flex-wrap items-center gap-md">
                  <div className="flex items-center gap-xs">
                    <div className="h-4 w-4 rounded-full border border-secondary-fixed bg-secondary-fixed/40" />
                    <span className="font-label-md text-label-md text-on-surface-variant">Ngày có lịch thi</span>
                  </div>
                  <div className="flex items-center gap-xs">
                    <div className="h-4 w-4 rounded-full border border-outline-variant bg-surface-container-low" />
                    <span className="font-label-md text-label-md text-on-surface-variant">Ngày thường</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-lg">
              <div className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-lg shadow-sm">
                <div className="mb-lg flex items-center justify-between">
                  <h3 className="font-headline-sm text-headline-sm text-primary">Danh sách thi sắp tới</h3>
                  <span className="rounded-full bg-primary-container px-3 py-1 text-xs font-bold text-on-primary-container">
                    {summary?.upcoming_count ?? 0}
                  </span>
                </div>

                {upcomingExams.length === 0 ? (
                  <p className="text-sm text-on-surface-variant">Không có kỳ thi sắp tới.</p>
                ) : (
                  <div className="space-y-md">
                    {upcomingExams.map((exam, index) => (
                      <ExamCard key={exam.id} exam={exam} highlighted={index === 0} />
                    ))}
                  </div>
                )}

                <Button
                  type="button"
                  className="group mt-lg flex w-full items-center justify-center gap-sm rounded-lg bg-primary py-3 font-bold text-white transition-all hover:bg-primary/90 print:hidden"
                  onClick={handlePrint}
                >
                  Xuất lịch thi (.PDF)
                  <span className="material-symbols-outlined text-md transition-transform group-hover:translate-y-1">
                    download
                  </span>
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ExamCard({ exam, highlighted }: { exam: StudentExamScheduleItem; highlighted?: boolean }) {
  return (
    <article
      className={`rounded-lg border border-outline-variant/50 p-md transition-shadow hover:shadow-md ${
        highlighted ? "bg-surface-container-low/50" : "group"
      }`}
    >
      <div className="mb-sm flex items-start justify-between">
        <span className="rounded bg-secondary-container px-2 py-1 text-[10px] font-bold uppercase text-on-secondary-container">
          {exam.phase_label}
        </span>
        <span className="font-label-md text-label-md font-bold text-primary">
          {formatShortDate(exam.exam_date)}
        </span>
      </div>
      <h4 className="mb-xs text-body-md font-bold text-on-surface transition-colors group-hover:text-primary">
        {exam.display_title}
      </h4>
      <div className="space-y-xs">
        {exam.time_label && (
          <div className="flex items-center gap-xs text-body-sm text-on-surface-variant">
            <span className="material-symbols-outlined text-md">schedule</span>
            {exam.time_label}
          </div>
        )}
        {exam.window_label && (
          <div className="flex items-center gap-xs text-body-sm text-on-surface-variant">
            <span className="material-symbols-outlined text-md">event</span>
            {exam.window_label}
          </div>
        )}
        {exam.room_label && (
          <div className="flex items-center gap-xs text-body-sm text-on-surface-variant">
            <span className="material-symbols-outlined text-md">location_on</span>
            {exam.room_label}
          </div>
        )}
      </div>
      {(exam.is_today || exam.quiz_status === "open") && (
        <Link
          href={exam.prepare_url}
          className="mt-md inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline"
        >
          {exam.schedule_kind === "quiz_window" ? "Làm bài kiểm tra" : "Chuẩn bị thi"}
          <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
        </Link>
      )}
    </article>
  );
}
