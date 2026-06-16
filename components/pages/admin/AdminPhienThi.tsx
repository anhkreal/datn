"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { fetchProctoringViolations } from "@/lib/api/proctoringReports";
import type { ProctoringViolation } from "@/lib/api/proctoringReports.types";

function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "short",
    timeStyle: "medium",
  }).format(new Date(value));
}

function formatTime(value: string): string {
  return new Intl.DateTimeFormat("vi-VN", {
    timeStyle: "medium",
  }).format(new Date(value));
}

export function AdminPhienThiContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session");

  const [violations, setViolations] = useState<ProctoringViolation[]>([]);
  const [isLoading, setIsLoading] = useState(Boolean(sessionId));
  const [error, setError] = useState<string | null>(null);

  const loadSessionViolations = useCallback(async (session: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetchProctoringViolations({
        page: 1,
        page_size: 100,
      });
      const filtered = response.results.filter(
        (item) => String(item.session_id) === session,
      );
      setViolations(filtered);
      if (filtered.length === 0) {
        setError("Không tìm thấy vi phạm cho phiên thi này.");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Không thể tải nhật ký vi phạm phiên thi.",
      );
      setViolations([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!sessionId) return;
    void loadSessionViolations(sessionId);
  }, [loadSessionViolations, sessionId]);

  const summary = useMemo(() => {
    if (violations.length === 0) return null;
    const first = violations[0];
    return {
      student: first.student,
      courseSection: first.course_section,
      quiz: first.quiz,
      count: violations.length,
    };
  }, [violations]);

  const handleBack = () => {
    router.push("/admin/bao-cao");
  };

  if (!sessionId) {
    return (
      <div className="page-inner">
        <div className="rounded-xl border border-dashed border-outline-variant bg-surface-container-low px-lg py-xl text-center">
          <span className="material-symbols-outlined mb-sm text-[40px] text-outline">
            quiz
          </span>
          <h2 className="font-headline-md text-headline-md text-on-surface">
            Chọn phiên thi từ báo cáo
          </h2>
          <p className="mt-sm font-body-md text-body-md text-on-surface-variant">
            Vào trang Báo cáo vi phạm thi, chọn &quot;Xem chi tiết phiên
            thi&quot; trên một dòng vi phạm.
          </p>
          <Button
            className="mt-lg rounded-lg bg-primary px-lg py-sm font-label-md text-label-md text-on-primary"
            onClick={handleBack}
            type="button"
          >
            Đến báo cáo vi phạm
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-inner">
      <button
        className="mb-lg flex items-center gap-sm text-on-surface-variant transition-colors hover:text-primary"
        onClick={handleBack}
        type="button"
      >
        <span className="material-symbols-outlined text-sm">arrow_back</span>
        <span className="font-label-md text-label-md hover:underline">
          Quay lại báo cáo giám sát
        </span>
      </button>

      <div className="mb-xl">
        <h2 className="font-headline-lg text-headline-lg font-bold text-primary">
          Chi tiết phiên thi &amp; nhật ký vi phạm
        </h2>
        <p className="mt-xs text-body-md text-on-surface-variant">
          Phiên thi #{sessionId}: các hành vi bất thường được ghi nhận.
        </p>
      </div>

      {isLoading ? (
        <div className="rounded-xl border border-outline-variant bg-surface-container-low px-lg py-xl text-center text-on-surface-variant">
          Đang tải nhật ký vi phạm...
        </div>
      ) : error && !summary ? (
        <div className="rounded-xl border border-error/30 bg-error-container/10 px-lg py-xl text-center">
          <p className="font-body-md text-body-md text-error">{error}</p>
          <Button
            className="mt-md rounded-lg border border-outline-variant px-lg py-sm font-label-md text-label-md"
            onClick={() => void loadSessionViolations(sessionId)}
            type="button"
          >
            Thử lại
          </Button>
        </div>
      ) : summary ? (
        <div className="grid grid-cols-12 gap-lg">
          <div className="col-span-12 h-fit rounded-xl border border-outline-variant bg-surface-container-lowest p-lg shadow-sm lg:col-span-4">
            <div className="mb-lg">
              <h3 className="font-headline-sm text-headline-sm font-bold text-primary">
                {summary.student.full_name}
              </h3>
              <p className="text-body-md text-on-surface-variant">
                MSSV: {summary.student.user_code}
              </p>
            </div>
            <div className="space-y-sm">
              <div className="flex items-center justify-between border-b border-outline-variant py-xs">
                <span className="text-body-sm font-medium text-outline">
                  Bài kiểm tra
                </span>
                <span className="text-body-sm font-semibold">
                  {summary.quiz.title}
                </span>
              </div>
              <div className="flex items-center justify-between border-b border-outline-variant py-xs">
                <span className="text-body-sm font-medium text-outline">
                  Lớp học phần
                </span>
                <span className="text-body-sm font-semibold text-primary">
                  {summary.courseSection.code}
                </span>
              </div>
              <div className="flex items-center justify-between py-xs">
                <span className="text-body-sm font-medium text-outline">
                  Số vi phạm
                </span>
                <span className="rounded-full bg-error-container px-sm py-[2px] text-label-md font-bold text-error">
                  {String(summary.count).padStart(2, "0")}
                </span>
              </div>
            </div>
          </div>

          <div className="col-span-12 lg:col-span-8">
            <div className="overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest shadow-sm">
              <div className="flex items-center justify-between border-b border-outline-variant bg-surface-container-low px-lg py-md">
                <h4 className="font-headline-sm text-headline-sm font-bold text-primary">
                  Nhật ký vi phạm
                </h4>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-surface-container font-label-md text-label-md uppercase tracking-wide text-on-surface">
                    <tr>
                      <th className="px-lg py-md">STT</th>
                      <th className="px-lg py-md">Thời gian</th>
                      <th className="px-lg py-md">Loại vi phạm</th>
                      <th className="px-lg py-md">Mô tả</th>
                    </tr>
                  </thead>
                  <tbody className="text-body-md">
                    {violations.map((item, index) => (
                      <tr
                        key={item.id}
                        className="border-t border-outline-variant/50 transition-colors hover:bg-surface-container-high"
                      >
                        <td className="px-lg py-md">
                          {String(index + 1).padStart(2, "0")}
                        </td>
                        <td className="px-lg py-md font-medium">
                          {formatTime(item.detected_at)}
                          <div className="text-body-sm text-on-surface-variant">
                            {formatDateTime(item.detected_at)}
                          </div>
                        </td>
                        <td className="px-lg py-md">
                          <span className="rounded-lg bg-error-container px-sm py-xs text-body-sm font-bold text-error">
                            {item.violation_type_label}
                          </span>
                        </td>
                        <td className="px-lg py-md text-on-surface-variant">
                          {item.description}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
