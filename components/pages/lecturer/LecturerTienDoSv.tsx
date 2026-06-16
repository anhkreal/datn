"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { ToastStack } from "@/components/ui/ToastStack";
import { useToast } from "@/hooks/useToast";
import { fetchStudentProgressDetail } from "@/lib/api/lecturerProgress";
import type { StudentProgressDetailResponse } from "@/lib/api/lecturerProgress.types";

function materialIcon(materialType: string): string {
  switch (materialType) {
    case "video":
      return "play_circle";
    case "pdf":
    case "docx":
      return "description";
    case "practice":
      return "code";
    default:
      return "article";
  }
}

function quizStatusClass(status: string | null): string {
  if (status === "submitted" || status === "auto_submitted") {
    return "bg-green-100 text-green-700";
  }
  if (status === "in_progress") {
    return "bg-amber-100 text-amber-700";
  }
  return "bg-surface-container-highest text-on-surface-variant";
}

function formatSubmittedAt(value: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("vi-VN");
}

export function LecturerTienDoSvContent() {
  const searchParams = useSearchParams();
  const sectionId = Number(searchParams.get("section_id"));
  const enrollmentId = Number(searchParams.get("enrollment_id"));
  const isValid = Number.isFinite(sectionId) && sectionId > 0 && Number.isFinite(enrollmentId) && enrollmentId > 0;

  const { toasts, showError, dismiss } = useToast();
  const [detail, setDetail] = useState<StudentProgressDetailResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isValid) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    void fetchStudentProgressDetail(sectionId, enrollmentId)
      .then(setDetail)
      .catch((err) => {
        showError(err instanceof Error ? err.message : "Không thể tải chi tiết sinh viên.");
      })
      .finally(() => setIsLoading(false));
  }, [enrollmentId, isValid, sectionId, showError]);

  if (!isValid) {
    return (
      <div className="page-inner">
        <p className="text-on-surface-variant">Thiếu thông tin lớp hoặc sinh viên.</p>
        <Link href="/giang-vien/tien-do" className="mt-md inline-block text-primary hover:underline">
          Quay lại danh sách
        </Link>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="page-inner">
        <p className="text-on-surface-variant">Đang tải chi tiết sinh viên...</p>
      </div>
    );
  }

  if (!detail) {
    return (
      <div className="page-inner">
        <p className="text-on-surface-variant">Không tìm thấy dữ liệu sinh viên.</p>
        <Link href="/giang-vien/tien-do" className="mt-md inline-block text-primary hover:underline">
          Quay lại danh sách
        </Link>
      </div>
    );
  }

  const { student, section, chapters, quizzes, class_stats, ranking } = detail;
  const backHref = `/giang-vien/tien-do?section_id=${section.id}`;

  const gradeBars = [
    { label: "Thấp nhất", value: class_stats.min_grade, height: "40%", highlight: false },
    { label: "Trung bình", value: class_stats.avg_grade, height: "65%", highlight: false },
    { label: `${student.student_name.split(" ").slice(-1)[0]} (SV)`, value: class_stats.student_grade, height: "85%", highlight: true },
    { label: "Cao nhất", value: class_stats.max_grade, height: "95%", highlight: false },
  ];

  return (
    <div className="mx-auto w-full max-w-[1200px]">
      <ToastStack toasts={toasts} onDismiss={dismiss} />

      <div className="mb-xl">
        <div className="mb-base flex items-center gap-xs text-sm text-on-surface-variant">
          <Link href={backHref} className="hover:text-primary">
            Theo dõi tiến độ
          </Link>
          <span className="material-symbols-outlined text-sm">chevron_right</span>
          <span className="font-medium text-on-surface">Chi tiết sinh viên</span>
        </div>

        <div className="flex flex-col justify-between gap-lg rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-lg shadow-sm md:flex-row md:items-end">
          <div className="flex items-center gap-lg">
            <div className="flex h-20 w-20 items-center justify-center rounded-xl bg-primary-container text-on-primary-container">
              <span className="text-2xl font-bold">{student.student_initials}</span>
            </div>
            <div>
              <h1 className="mb-xs font-headline-lg text-headline-lg text-primary">{student.student_name}</h1>
              <div className="flex flex-wrap gap-md text-on-surface-variant">
                <span className="flex items-center gap-xs">
                  <span className="material-symbols-outlined text-base">badge</span>
                  MSSV: {student.student_code}
                </span>
                <span className="flex items-center gap-xs">
                  <span className="material-symbols-outlined text-base">groups</span>
                  Lớp: {student.class_name ?? section.code}
                </span>
              </div>
            </div>
          </div>
          <Link href={backHref}>
            <Button
              type="button"
              className="flex items-center gap-base rounded-lg bg-primary px-lg py-md font-semibold text-on-primary shadow-md transition-all hover:brightness-110 active:scale-95"
            >
              <span className="material-symbols-outlined">arrow_back</span>
              Quay lại danh sách
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-xl xl:grid-cols-12">
        <section className="flex flex-col gap-lg xl:col-span-7">
          <div className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-lg shadow-sm">
            <div className="mb-lg flex items-center justify-between">
              <h3 className="font-headline-sm text-headline-sm text-primary">Chi tiết học liệu</h3>
              <span className="rounded bg-secondary-container px-base py-xs text-xs font-bold text-on-secondary-container">
                Tổng {student.progress_percent}%
              </span>
            </div>

            {chapters.length === 0 ? (
              <p className="text-on-surface-variant">Chưa có học liệu được xuất bản.</p>
            ) : (
              <div className="space-y-xl">
                {chapters.map((chapter) => (
                  <div key={chapter.id} className="space-y-md">
                    <h4 className="border-l-4 border-primary pl-base font-bold text-on-surface">
                      {chapter.title}
                      <span className="ml-sm text-sm font-normal text-on-surface-variant">
                        ({chapter.progress_percent}%)
                      </span>
                    </h4>
                    <div className="space-y-sm pl-base">
                      {chapter.materials.map((material) => (
                        <div key={material.id}>
                          <div className="mb-xs flex justify-between text-sm">
                            <span className="flex items-center gap-xs">
                              <span className="material-symbols-outlined text-base text-primary">
                                {materialIcon(material.material_type)}
                              </span>
                              {material.material_type_label}: {material.title}
                            </span>
                            <span className="font-semibold text-primary">{material.progress_percent}%</span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-surface-container-high">
                            <div
                              className="h-full rounded-full bg-primary"
                              style={{ width: `${material.progress_percent}%`, opacity: Math.max(material.progress_percent / 100, 0.3) }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-lg shadow-sm">
            <h3 className="mb-lg font-headline-sm text-headline-sm text-primary">Bảng điểm Quiz</h3>
            {quizzes.length === 0 ? (
              <p className="text-on-surface-variant">Chưa có bài Quiz trong khóa học.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="border-b border-outline-variant bg-surface-container-low">
                    <tr>
                      <th className="px-md py-md text-label-md font-semibold uppercase tracking-wider text-on-surface-variant">
                        Tên Quiz
                      </th>
                      <th className="px-md py-md text-label-md font-semibold uppercase tracking-wider text-on-surface-variant">
                        Điểm số
                      </th>
                      <th className="px-md py-md text-label-md font-semibold uppercase tracking-wider text-on-surface-variant">
                        Ngày thực hiện
                      </th>
                      <th className="px-md py-md text-label-md font-semibold uppercase tracking-wider text-on-surface-variant">
                        Trạng thái
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/30">
                    {quizzes.map((quiz) => (
                      <tr key={quiz.quiz_id} className="transition-colors hover:bg-surface-container-lowest">
                        <td className="px-md py-md font-medium">{quiz.title}</td>
                        <td className="px-md py-md font-bold text-primary">{quiz.score ?? "—"}</td>
                        <td className="px-md py-md text-on-surface-variant">{formatSubmittedAt(quiz.submitted_at)}</td>
                        <td className="px-md py-md">
                          <span className={`rounded-full px-base py-xs text-xs font-bold ${quizStatusClass(quiz.status)}`}>
                            {quiz.status_label}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        <section className="flex flex-col gap-lg xl:col-span-5">
          <div className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-lg shadow-sm">
            <div className="mb-xl flex items-center justify-between">
              <h3 className="font-headline-sm text-headline-sm text-primary">So sánh điểm lớp</h3>
              <Link href={backHref} className="text-sm font-medium text-primary hover:underline">
                Xem chi tiết lớp
              </Link>
            </div>
            <div className="relative flex h-64 w-full items-end justify-between px-md pt-lg">
              <div className="pointer-events-none absolute inset-0 flex flex-col justify-between opacity-10">
                {[0, 1, 2, 3].map((line) => (
                  <div key={line} className="w-full border-t border-on-surface" />
                ))}
              </div>
              {gradeBars.map((bar) => (
                <div key={bar.label} className="group relative flex w-1/5 flex-col items-center gap-sm">
                  <div
                    className={`w-full rounded-t-lg transition-all ${bar.highlight ? "bg-primary shadow-lg ring-4 ring-primary/10" : "bg-surface-dim"}`}
                    style={{ height: bar.height }}
                  />
                  <span className={`text-xs ${bar.highlight ? "font-bold text-primary" : "font-medium text-on-surface-variant"}`}>
                    {bar.label}
                  </span>
                  {bar.value && (
                    <div
                      className={`absolute -top-base rounded px-base py-xs text-xs ${bar.highlight ? "bg-primary font-bold text-on-primary opacity-100 shadow-lg" : "bg-inverse-surface text-inverse-on-surface opacity-0 transition-opacity group-hover:opacity-100"}`}
                    >
                      {bar.value}
                    </div>
                  )}
                </div>
              ))}
            </div>
            {ranking.percentile_top !== null && (
              <div className="mt-xl rounded-lg bg-surface-container-low p-md">
                <p className="text-sm text-on-surface-variant">
                  Thuộc nhóm <strong>{ranking.percentile_top}% dẫn đầu</strong> lớp về tiến độ học liệu.
                </p>
              </div>
            )}
          </div>

          <div className="relative overflow-hidden rounded-xl bg-primary-container p-lg text-on-primary shadow-lg">
            <div className="relative z-10">
              <h3 className="mb-md font-headline-sm text-headline-sm">Nhận xét nhanh</h3>
              <ul className="space-y-md text-sm">
                <li className="flex items-start gap-base">
                  <span className="material-symbols-outlined text-on-primary-container">check_circle</span>
                  <span>
                    Tiến độ học liệu: <strong>{student.progress_percent}%</strong>
                  </span>
                </li>
                <li className="flex items-start gap-base">
                  <span className="material-symbols-outlined text-on-primary-container">stars</span>
                  <span>
                    Tổng kết: <strong>{student.final_grade ?? "—"}</strong>
                    {student.quiz_average ? ` | Quiz TB: ${student.quiz_average}` : ""}
                  </span>
                </li>
                {ranking.rank !== null && (
                  <li className="flex items-start gap-base">
                    <span className="material-symbols-outlined text-on-primary-container">leaderboard</span>
                    <span>
                      Xếp hạng tiến độ: <strong>{ranking.rank}</strong> / {ranking.total_students}
                    </span>
                  </li>
                )}
              </ul>
            </div>
            <div className="absolute -bottom-16 -right-16 h-48 w-48 rounded-full bg-on-primary-container opacity-20 blur-3xl" />
          </div>
        </section>
      </div>
    </div>
  );
}
