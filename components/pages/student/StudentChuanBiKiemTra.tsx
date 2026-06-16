"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { ToastStack } from "@/components/ui/ToastStack";
import { useToast } from "@/hooks/useToast";
import { fetchQuizPrep, startQuizAttempt } from "@/lib/api/studentQuizAttempt";
import type { QuizPrepResponse } from "@/lib/api/studentQuizAttempt.types";
import { openExamRoomWindow } from "@/lib/examWindow";

export function StudentChuanBiKiemTraContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toasts, showError, dismiss } = useToast();

  const enrollmentId = Number(searchParams.get("enrollment_id") ?? "");
  const quizId = Number(searchParams.get("quiz_id") ?? "");

  const [prep, setPrep] = useState<QuizPrepResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [agreed, setAgreed] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [examWindowOpened, setExamWindowOpened] = useState(false);

  const openExamSession = useCallback(
    (attemptId: number) => {
      const popup = openExamRoomWindow(attemptId);
      if (popup) {
        setExamWindowOpened(true);
        popup.focus();
        return;
      }
      router.push(`/hoc-vien/phong-thi?attempt_id=${attemptId}&popup=1`);
    },
    [router],
  );

  const loadPrep = useCallback(async () => {
    if (!enrollmentId || !quizId) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const data = await fetchQuizPrep(quizId, enrollmentId);
      setPrep(data);
    } catch (err) {
      showError(err instanceof Error ? err.message : "Không thể tải thông tin bài kiểm tra.");
    } finally {
      setIsLoading(false);
    }
  }, [enrollmentId, quizId, showError]);

  useEffect(() => {
    void loadPrep();
  }, [loadPrep]);

  const handleStart = async () => {
    if (!prep || !agreed) return;
    setIsStarting(true);
    try {
      const attempt = await startQuizAttempt(quizId, enrollmentId);
      openExamSession(attempt.attempt_id);
    } catch (err) {
      showError(err instanceof Error ? err.message : "Không thể bắt đầu bài kiểm tra.");
    } finally {
      setIsStarting(false);
    }
  };

  const handleResume = () => {
    if (!prep?.in_progress_attempt_id) return;
    openExamSession(prep.in_progress_attempt_id);
  };

  if (!enrollmentId || !quizId) {
    return (
      <div className="page-content">
        <div className="page-inner">
          <p className="text-on-surface-variant">
            Thiếu tham số `enrollment_id` hoặc `quiz_id`. Vui lòng mở bài kiểm tra từ khóa học.
          </p>
          <Link href="/hoc-vien/khoa-hoc" className="mt-md inline-block text-primary hover:underline">
            Quay lại khóa học
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-content">
      <ToastStack toasts={toasts} onDismiss={dismiss} />

      <div className="page-inner mx-auto max-w-5xl space-y-lg">
        <nav className="mb-md flex gap-2 text-sm text-on-surface-variant">
          <Link href="/hoc-vien/khoa-hoc" className="transition-colors hover:text-primary">
            Lớp học phần của tôi
          </Link>
          <span>/</span>
          <Link
            href={`/hoc-vien/hoc?enrollment_id=${enrollmentId}`}
            className="transition-colors hover:text-primary"
          >
            {prep?.subject_name ?? "Lớp học phần"}
          </Link>
          <span>/</span>
          <span className="font-medium text-on-surface">Chuẩn bị làm bài kiểm tra</span>
        </nav>

        {isLoading ? (
          <p className="text-on-surface-variant">Đang tải thông tin bài kiểm tra...</p>
        ) : !prep ? (
          <p className="text-on-surface-variant">Không tìm thấy bài kiểm tra.</p>
        ) : (
          <>
            <div className="flex flex-col items-start justify-between gap-lg rounded-xl border border-outline-variant bg-surface-container-lowest p-lg shadow-sm md:flex-row md:items-center">
              <div className="flex-1">
                <p className="text-xs font-bold uppercase tracking-wide text-primary">
                  {prep.subject_code} · {prep.quiz_status_label}
                </p>
                <h2 className="mt-xs font-headline-sm text-headline-sm font-bold text-primary">
                  {prep.title}
                </h2>
                {prep.chapter_title && (
                  <p className="mt-xs text-sm text-on-surface-variant">{prep.chapter_title}</p>
                )}
              </div>
              <div className="flex flex-col gap-1 border-outline-variant md:border-r md:pr-lg">
                <p className="text-body-sm text-on-surface-variant">
                  <span className="font-semibold">Thời gian:</span> {prep.duration_minutes} phút
                </p>
                <p className="text-body-sm text-on-surface-variant">
                  <span className="font-semibold">Số lượng:</span> {prep.question_count} câu
                </p>
              </div>
              <div className="flex flex-col gap-1 md:pl-lg">
                <p className="text-body-sm text-on-surface-variant">
                  <span className="font-semibold">Lần làm bài:</span>{" "}
                  {prep.attempts_used}/{prep.max_attempts}
                </p>
                <p className="text-body-sm text-on-surface-variant">
                  <span className="font-semibold">Thang điểm:</span> {prep.max_score}
                </p>
              </div>
            </div>

            {examWindowOpened && (
              <div className="rounded-lg border border-primary/30 bg-primary-container/20 p-md text-sm text-on-surface">
                Phòng thi đã mở trong cửa sổ riêng. Vui lòng làm bài ở cửa sổ đó — trang này
                có thể đóng hoặc quay lại khóa học.
              </div>
            )}

            {prep.block_reason && !prep.in_progress_attempt_id && (
              <div className="rounded-lg border border-error/30 bg-error-container/20 p-md text-sm text-error">
                {prep.block_reason}
              </div>
            )}

            <div className="space-y-xl rounded-xl border border-outline-variant bg-surface-container-lowest p-xl shadow-sm">
              <div>
                <h3 className="mb-md flex items-center gap-2 font-headline-sm text-headline-sm font-bold text-primary">
                  <span className="material-symbols-outlined text-primary">info</span>
                  HƯỚNG DẪN LÀM BÀI
                </h3>
                <ul className="ml-4 list-inside list-disc space-y-2 text-body-md text-on-surface">
                  <li className="pl-2">Sinh viên đọc kỹ câu hỏi trước khi chọn đáp án.</li>
                  <li className="pl-2">Hệ thống tự động lưu nháp đáp án sau mỗi câu chọn.</li>
                  <li className="pl-2">
                    Thời gian đếm ngược được đồng bộ từ máy chủ — làm mới trang (F5) không reset thời
                    gian.
                  </li>
                  <li className="pl-2">
                    Có thể di chuyển qua lại giữa các câu hỏi thông qua bảng số thứ tự bên phải.
                  </li>
                </ul>
              </div>

              {prep.is_proctored && (
                <div className="border-t border-outline-variant pt-lg">
                  <h3 className="mb-md flex items-center gap-2 font-headline-sm text-headline-sm font-bold text-error">
                    <span className="material-symbols-outlined text-error">warning</span>
                    NỘI QUY NGHIÊM NGẶT PHÒNG THI
                  </h3>
                  <ul className="ml-4 list-inside list-disc space-y-2 text-body-md text-on-surface">
                    <li className="pl-2 font-medium">
                      <span className="text-error">KHÔNG ĐƯỢC</span> rời tab hoặc chuyển cửa sổ (
                      ghi nhận TAB_SWITCH).
                    </li>
                    <li className="pl-2 font-medium">
                      <span className="text-error">KHÔNG ĐƯỢC</span> mất tập trung khỏi màn hình thi (
                      ghi nhận BLUR).
                    </li>
                    <li className="pl-2">
                      Vi phạm nhiều lần có thể dẫn đến tự động nộp bài theo quy định hệ thống.
                    </li>
                  </ul>
                </div>
              )}
            </div>

            <div className="space-y-lg pt-lg">
              <label className="group flex cursor-pointer items-start gap-md">
                <input
                  type="checkbox"
                  className="mt-1 h-5 w-5 rounded border-outline text-primary focus:ring-primary"
                  checked={agreed}
                  onChange={(event) => setAgreed(event.target.checked)}
                />
                <span className="text-body-md font-semibold text-on-surface transition-colors group-hover:text-primary">
                  Tôi đã đọc kỹ hướng dẫn, nội quy và cam kết không gian lận trong quá trình làm bài
                  thi.
                </span>
              </label>

              <div className="flex flex-col gap-md pt-md sm:flex-row sm:items-center">
                <Link
                  href={`/hoc-vien/hoc?enrollment_id=${enrollmentId}`}
                  className="rounded-lg border border-outline px-xl py-2.5 text-center font-bold text-on-surface-variant transition-colors hover:bg-surface-container"
                >
                  Quay lại
                </Link>

                {prep.in_progress_attempt_id ? (
                  <Button
                    type="button"
                    className="flex-1 rounded-lg bg-primary px-xl py-2.5 font-bold text-on-primary transition-all hover:bg-primary/90 sm:min-w-[200px] sm:flex-none"
                    onClick={handleResume}
                  >
                    Tiếp tục phiên đang làm
                  </Button>
                ) : (
                  <Button
                    type="button"
                    disabled={!agreed || !prep.can_start || isStarting}
                    className={`flex-1 rounded-lg px-xl py-2.5 font-bold transition-all sm:min-w-[200px] sm:flex-none ${
                      agreed && prep.can_start && !isStarting
                        ? "bg-primary text-on-primary hover:bg-primary/90"
                        : "cursor-not-allowed bg-primary/50 text-on-primary opacity-50"
                    }`}
                    onClick={() => void handleStart()}
                  >
                    {isStarting ? "Đang khởi tạo..." : "BẮT ĐẦU LÀM BÀI"}
                  </Button>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
