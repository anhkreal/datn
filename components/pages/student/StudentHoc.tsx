"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { ExamModalOverlay } from "@/components/pages/student/ExamModalOverlay";
import { StudyChatPanel } from "@/components/pages/student/StudyChatPanel";
import { ToastStack } from "@/components/ui/ToastStack";
import { useToast } from "@/hooks/useToast";
import {
  downloadStudentMaterial,
  fetchStudentMaterialBlobUrl,
  fetchStudentMaterialDetail,
  fetchStudentStudyWorkspace,
  submitStudentMaterialReport,
  updateStudentStudyProgress,
} from "@/lib/api/studentStudy";
import type {
  StudentStudyItem,
  StudentStudyMaterialDetail,
  StudentStudyWorkspace,
} from "@/lib/api/studentStudy.types";

function materialIcon(type: string): string {
  switch (type) {
    case "video":
      return "videocam";
    case "pdf":
    case "docx":
      return "description";
    case "quiz":
      return "quiz";
    default:
      return "menu_book";
  }
}

function pickDefaultItem(items: StudentStudyItem[]): StudentStudyItem | null {
  if (items.length === 0) return null;
  const incomplete = items.find((item) => !item.is_quiz && item.progress_percent < 100);
  if (incomplete) return incomplete;
  return items.find((item) => !item.is_quiz) ?? items[0];
}

export function StudentHocContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toasts, showSuccess, showError, dismiss } = useToast();

  const enrollmentId = Number(searchParams.get("enrollment_id") ?? "");
  const itemIdParam = searchParams.get("item_id");
  const quizIdParam = searchParams.get("quiz_id");

  const [workspace, setWorkspace] = useState<StudentStudyWorkspace | null>(null);
  const [selectedItem, setSelectedItem] = useState<StudentStudyMaterialDetail | null>(null);
  const [selectedQuiz, setSelectedQuiz] = useState<StudentStudyItem | null>(null);
  const [expandedChapters, setExpandedChapters] = useState<Record<number, boolean>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingItem, setIsLoadingItem] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "ai">("overview");
  const [mediaUrl, setMediaUrl] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportContent, setReportContent] = useState("");
  const [isSubmittingReport, setIsSubmittingReport] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);

  const progressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const loadWorkspace = useCallback(async () => {
    if (!enrollmentId || Number.isNaN(enrollmentId)) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const data = await fetchStudentStudyWorkspace(enrollmentId);
      setWorkspace(data);

      const expanded: Record<number, boolean> = {};
      data.chapters.forEach((chapter) => {
        expanded[chapter.id] = true;
      });
      setExpandedChapters(expanded);

      let nextMaterial: StudentStudyItem | null = null;
      let nextQuiz: StudentStudyItem | null = null;

      if (quizIdParam) {
        nextQuiz = data.items.find((item) => item.is_quiz && item.quiz_id === Number(quizIdParam)) ?? null;
      } else if (itemIdParam) {
        nextMaterial = data.items.find((item) => !item.is_quiz && item.id === Number(itemIdParam)) ?? null;
      } else {
        nextMaterial = pickDefaultItem(data.items);
      }

      if (nextQuiz) {
        setSelectedQuiz(nextQuiz);
        setSelectedItem(null);
        setMediaUrl(null);
      } else if (nextMaterial) {
        setSelectedQuiz(null);
      } else {
        setSelectedQuiz(null);
        setSelectedItem(null);
        setMediaUrl(null);
      }
    } catch (err) {
      showError(err instanceof Error ? err.message : "Không thể tải nội dung học.");
    } finally {
      setIsLoading(false);
    }
  }, [enrollmentId, itemIdParam, quizIdParam, showError]);

  useEffect(() => {
    void loadWorkspace();
  }, [loadWorkspace]);

  useEffect(() => {
    if (!enrollmentId || !workspace || selectedQuiz) return;
    const materialItem = itemIdParam
      ? workspace.items.find((item) => !item.is_quiz && item.id === Number(itemIdParam))
      : pickDefaultItem(workspace.items);
    if (!materialItem) {
      setSelectedItem(null);
      setMediaUrl(null);
      return;
    }

    setIsLoadingItem(true);
    void fetchStudentMaterialDetail(enrollmentId, materialItem.id)
      .then(async (detail) => {
        setSelectedItem(detail);
        if (detail.material_type === "video" && detail.has_file) {
          const blobUrl = await fetchStudentMaterialBlobUrl(enrollmentId, detail.id, true);
          setMediaUrl((prev) => {
            if (prev) URL.revokeObjectURL(prev);
            return blobUrl;
          });
        } else if (detail.material_type === "pdf" && detail.has_file) {
          const blobUrl = await fetchStudentMaterialBlobUrl(enrollmentId, detail.id, true);
          setMediaUrl((prev) => {
            if (prev) URL.revokeObjectURL(prev);
            return blobUrl;
          });
        } else {
          setMediaUrl((prev) => {
            if (prev) URL.revokeObjectURL(prev);
            return null;
          });
        }
        if (detail.material_type !== "video" && detail.progress_percent < 100) {
          void updateStudentStudyProgress(enrollmentId, {
            chapter_item_id: detail.id,
            progress_percent: 100,
          }).then((result) => {
            setWorkspace((current) =>
              current
                ? {
                    ...current,
                    progress_percent: result.course_progress_percent,
                    completed_items: result.completed_items,
                    chapters: current.chapters.map((chapter) => ({
                      ...chapter,
                      items: chapter.items.map((item) =>
                        item.id === detail.id
                          ? { ...item, progress_percent: 100, completion_status: "completed" }
                          : item,
                      ),
                      progress_percent: Math.round(
                        chapter.items.reduce(
                          (sum, item) =>
                            sum + (item.id === detail.id ? 100 : item.progress_percent),
                          0,
                        ) / Math.max(chapter.items.length, 1),
                      ),
                    })),
                  }
                : current,
            );
            setSelectedItem((current) =>
              current ? { ...current, progress_percent: 100, completion_status: "completed" } : current,
            );
          });
        }
      })
      .catch((err) => {
        showError(err instanceof Error ? err.message : "Không thể tải bài học.");
      })
      .finally(() => setIsLoadingItem(false));
  }, [enrollmentId, itemIdParam, selectedQuiz?.quiz_id, workspace?.items.length, showError]);

  useEffect(() => {
    return () => {
      if (mediaUrl) URL.revokeObjectURL(mediaUrl);
      if (progressTimerRef.current) clearTimeout(progressTimerRef.current);
    };
  }, [mediaUrl]);

  const currentChapterTitle = useMemo(() => {
    if (selectedQuiz) {
      return workspace?.chapters.find((chapter) => chapter.id === selectedQuiz.chapter_id)?.title ?? "";
    }
    if (!selectedItem) return "";
    return selectedItem.chapter_title;
  }, [selectedItem, selectedQuiz, workspace]);

  const updateUrl = (params: { itemId?: number; quizId?: number }) => {
    const query = new URLSearchParams();
    query.set("enrollment_id", String(enrollmentId));
    if (params.quizId) {
      query.set("quiz_id", String(params.quizId));
    } else if (params.itemId) {
      query.set("item_id", String(params.itemId));
    }
    router.replace(`/hoc-vien/hoc?${query.toString()}`);
  };

  const handleSelectMaterial = (item: StudentStudyItem) => {
    if (item.is_quiz) {
      setSelectedQuiz(item);
      setSelectedItem(null);
      setMediaUrl(null);
      updateUrl({ quizId: item.quiz_id ?? undefined });
      return;
    }
    setSelectedQuiz(null);
    updateUrl({ itemId: item.id });
  };

  const handleVideoProgress = (currentTime: number, duration: number) => {
    if (!selectedItem || !enrollmentId || duration <= 0) return;
    const percent = Math.min(100, Math.round((currentTime / duration) * 100));
    if (progressTimerRef.current) clearTimeout(progressTimerRef.current);
    progressTimerRef.current = setTimeout(() => {
      void updateStudentStudyProgress(enrollmentId, {
        chapter_item_id: selectedItem.id,
        progress_percent: percent,
        last_position_seconds: Math.floor(currentTime),
      }).then((result) => {
        setWorkspace((current) =>
          current
            ? {
                ...current,
                progress_percent: result.course_progress_percent,
                completed_items: result.completed_items,
                chapters: current.chapters.map((chapter) => ({
                  ...chapter,
                  items: chapter.items.map((item) =>
                    item.id === selectedItem.id
                      ? {
                          ...item,
                          progress_percent: result.progress_percent,
                          completion_status: result.completion_status,
                        }
                      : item,
                  ),
                })),
              }
            : current,
        );
        setSelectedItem((current) =>
          current
            ? {
                ...current,
                progress_percent: result.progress_percent,
                completion_status: result.completion_status,
                last_position_seconds: result.last_position_seconds,
              }
            : current,
        );
      });
    }, 1500);
  };

  const handleSubmitReport = async () => {
    if (!selectedItem || !enrollmentId) return;
    setIsSubmittingReport(true);
    try {
      await submitStudentMaterialReport(enrollmentId, {
        chapter_item_id: selectedItem.id,
        content: reportContent.trim(),
      });
      showSuccess("Đã gửi báo cáo lỗi bài giảng.");
      setReportOpen(false);
      setReportContent("");
    } catch (err) {
      showError(err instanceof Error ? err.message : "Không thể gửi báo cáo.");
    } finally {
      setIsSubmittingReport(false);
    }
  };

  if (!enrollmentId || Number.isNaN(enrollmentId)) {
    return (
      <div className="page-content p-xl">
        <p className="text-on-surface-variant">Vui lòng chọn lớp học phần từ trang Lớp học phần của tôi.</p>
        <Link href="/hoc-vien/khoa-hoc" className="mt-md inline-block text-primary hover:underline">
          Quay lại danh sách khóa học
        </Link>
      </div>
    );
  }

  if (isLoading) {
    return <div className="page-content p-xl text-on-surface-variant">Đang tải nội dung học...</div>;
  }

  if (!workspace) {
    return (
      <div className="page-content p-xl">
        <p className="text-on-surface-variant">Không tìm thấy nội dung học.</p>
        <Link href="/hoc-vien/khoa-hoc" className="mt-md inline-block text-primary hover:underline">
          Quay lại danh sách khóa học
        </Link>
      </div>
    );
  }

  return (
    <div className="page-content">
      <ToastStack toasts={toasts} onDismiss={dismiss} />

      <div className="learning-container flex w-full flex-1 overflow-hidden">
        <div className="learning-content w-full overflow-y-auto bg-surface-container-lowest p-xl box-border custom-scrollbar lg:w-[70%]">
          <nav className="mb-lg flex items-center gap-xs font-label-md text-on-surface-variant">
            <Link href="/hoc-vien/khoa-hoc" className="cursor-pointer transition-colors hover:text-primary">
              Lớp học phần của tôi
            </Link>
            <span className="material-symbols-outlined text-[16px]">chevron_right</span>
            <span className="font-semibold text-primary">{workspace.subject_name}</span>
            {currentChapterTitle && (
              <>
                <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                <span className="text-on-surface">{currentChapterTitle}</span>
              </>
            )}
          </nav>

          {selectedQuiz ? (
            <QuizPanel item={selectedQuiz} enrollmentId={enrollmentId} />
          ) : isLoadingItem ? (
            <p className="text-on-surface-variant">Đang tải bài học...</p>
          ) : selectedItem ? (
            <>
              {selectedItem.material_type === "video" && (
                <div className="group relative mb-xl aspect-video overflow-hidden rounded-xl bg-black shadow-sm">
                  {mediaUrl ? (
                    <video
                      ref={videoRef}
                      className="h-full w-full"
                      controls
                      src={mediaUrl}
                      onLoadedMetadata={() => {
                        if (videoRef.current && selectedItem.last_position_seconds > 0) {
                          videoRef.current.currentTime = selectedItem.last_position_seconds;
                        }
                      }}
                      onTimeUpdate={(event) => {
                        const target = event.currentTarget;
                        handleVideoProgress(target.currentTime, target.duration);
                      }}
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-white">
                      Video không khả dụng
                    </div>
                  )}
                </div>
              )}

              {selectedItem.material_type === "pdf" && mediaUrl && (
                <div className="mb-xl h-[70vh] overflow-hidden rounded-xl border border-outline-variant">
                  <iframe className="h-full w-full" src={mediaUrl} title={selectedItem.title} />
                </div>
              )}

              {(selectedItem.material_type === "docx" || selectedItem.material_type === "practice") && (
                <div className="mb-xl rounded-xl border border-outline-variant bg-surface-container-low p-lg">
                  <div className="flex items-center gap-md">
                    <span className="material-symbols-outlined text-[40px] text-primary">description</span>
                    <div>
                      <p className="font-medium">{selectedItem.file_name ?? selectedItem.title}</p>
                      <p className="text-sm text-on-surface-variant">{selectedItem.file_size_label}</p>
                    </div>
                  </div>
                  {selectedItem.has_file && (
                    <Button
                      type="button"
                      className="mt-md rounded-lg bg-primary px-md py-sm text-sm font-bold text-on-primary"
                      onClick={() =>
                        void downloadStudentMaterial(
                          enrollmentId,
                          selectedItem.id,
                          selectedItem.file_name ?? selectedItem.title,
                        ).catch((err) =>
                          showError(err instanceof Error ? err.message : "Không thể tải xuống."),
                        )
                      }
                    >
                      Tải xuống tài liệu
                    </Button>
                  )}
                </div>
              )}

              <div className="mb-xxl">
                <div className="mb-lg flex items-start justify-between gap-md">
                  <h2 className="font-headline-lg text-headline-lg text-primary">
                    Bài {selectedItem.item_number}: {selectedItem.title}
                  </h2>
                  {!selectedItem.is_quiz && (
                    <button
                      type="button"
                      className="flex shrink-0 items-center gap-1 text-orange-600 transition-colors hover:text-orange-700"
                      onClick={() => setReportOpen(true)}
                    >
                      <span className="material-symbols-outlined text-[18px]">flag</span>
                      <span className="text-sm font-medium">Báo cáo</span>
                    </button>
                  )}
                </div>

                <div className="mb-lg flex border-b border-outline-variant">
                  <button
                    type="button"
                    className={`px-gutter py-md text-sm transition-colors ${
                      activeTab === "overview"
                        ? "border-b-2 border-primary font-bold text-primary"
                        : "text-on-surface-variant hover:text-primary"
                    }`}
                    onClick={() => setActiveTab("overview")}
                  >
                    Tổng quan bài học
                  </button>
                  <button
                    type="button"
                    className={`px-gutter py-md text-sm transition-colors ${
                      activeTab === "ai"
                        ? "border-b-2 border-primary font-bold text-primary"
                        : "text-on-surface-variant hover:text-primary"
                    }`}
                    onClick={() => setActiveTab("ai")}
                  >
                    Hỏi đáp AI
                  </button>
                </div>

                {activeTab === "overview" ? (
                  <div className="space-y-md">
                    <p className="text-body-lg leading-relaxed text-on-surface-variant">
                      {selectedItem.description?.trim() ||
                        "Nội dung mô tả bài học sẽ được giảng viên cập nhật tại đây."}
                    </p>
                    <div className="mt-lg grid grid-cols-1 gap-md md:grid-cols-2">
                      <div className="flex items-start gap-base rounded-lg border border-outline-variant/50 bg-surface-container-lowest p-md">
                        <span className="material-symbols-outlined text-on-tertiary-container">schedule</span>
                        <span className="text-body-md">
                          Tiến độ: {selectedItem.progress_percent}%
                          {selectedItem.duration_label ? ` · ${selectedItem.duration_label}` : ""}
                        </span>
                      </div>
                      <div className="flex items-start gap-base rounded-lg border border-outline-variant/50 bg-surface-container-lowest p-md">
                        <span className="material-symbols-outlined text-on-tertiary-container">category</span>
                        <span className="text-body-md">{selectedItem.material_type_label}</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <StudyChatPanel
                    enrollmentId={enrollmentId}
                    itemId={selectedItem.id}
                    itemTitle={selectedItem.title}
                    materialType={selectedItem.material_type}
                    hasFile={selectedItem.has_file}
                    onError={showError}
                  />
                )}
              </div>
            </>
          ) : (
            <p className="text-on-surface-variant">Chọn một bài học từ danh sách bên phải để bắt đầu.</p>
          )}
        </div>

        <aside className="learning-sidebar box-border flex w-full flex-col border-l border-outline-variant bg-surface-container-low lg:w-[30%]">
          <div className="border-b border-outline-variant bg-surface-container-lowest p-lg">
            <div className="mb-sm flex items-center gap-sm text-primary">
              <span className="material-symbols-outlined">school</span>
              <h3 className="font-headline-sm font-bold text-primary">{workspace.subject_name}</h3>
            </div>
            <div className="space-y-base">
              <div className="flex items-center justify-between">
                <span className="font-label-md text-xs text-on-surface-variant">Tiến độ khóa học</span>
                <span className="font-label-md text-xs font-bold text-primary">{workspace.progress_percent}%</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-container-high">
                <div
                  className="h-full bg-primary transition-all duration-1000"
                  style={{ width: `${workspace.progress_percent}%` }}
                />
              </div>
              <p className="text-[10px] font-medium uppercase tracking-wider text-on-surface-variant">
                {workspace.completed_items}/{workspace.total_items} bài học hoàn thành
              </p>
            </div>
          </div>

          <div className="custom-scrollbar flex-1 overflow-y-auto">
            {workspace.chapters.map((chapter) => (
              <div key={chapter.id} className="chapter">
                <button
                  type="button"
                  className="group flex w-full cursor-pointer items-center justify-between border-b border-outline-variant/50 bg-surface-container p-md"
                  onClick={() =>
                    setExpandedChapters((current) => ({
                      ...current,
                      [chapter.id]: !current[chapter.id],
                    }))
                  }
                >
                  <span className="text-left font-label-md text-[11px] font-bold uppercase tracking-widest text-on-surface">
                    {chapter.title}
                  </span>
                  <span
                    className={`material-symbols-outlined text-on-surface-variant transition-transform ${
                      expandedChapters[chapter.id] ? "rotate-180" : ""
                    }`}
                  >
                    expand_more
                  </span>
                </button>

                {expandedChapters[chapter.id] && (
                  <div className="lessons-list">
                    {chapter.items.map((item) => {
                      const isActive = item.is_quiz
                        ? selectedQuiz?.quiz_id === item.quiz_id
                        : selectedItem?.id === item.id;
                      const isCompleted = item.progress_percent >= 100;
                      return (
                        <button
                          key={`${item.is_quiz ? "quiz" : "item"}-${item.id}`}
                          type="button"
                          className={`flex w-full cursor-pointer items-center gap-md border-b border-outline-variant/50 p-lg text-left transition-colors ${
                            isActive
                              ? "border-l-4 border-primary bg-surface-container-lowest"
                              : "hover:bg-surface-container-lowest"
                          }`}
                          onClick={() => handleSelectMaterial(item)}
                        >
                          <span
                            className={`material-symbols-outlined ${
                              isCompleted ? "text-on-tertiary-container" : isActive ? "text-primary" : "text-outline"
                            }`}
                            style={{ fontVariationSettings: isCompleted ? "'FILL' 1" : "'FILL' 0" }}
                          >
                            {isCompleted ? "check_circle" : "check_box_outline_blank"}
                          </span>
                          <div className="flex-1">
                            <p
                              className={`mb-1 text-sm ${
                                isActive ? "font-bold text-primary" : "font-medium text-on-surface"
                              }`}
                            >
                              {item.item_number}: {item.title}
                            </p>
                            <div className="space-y-xs">
                              <div className="mb-1 flex items-center justify-between text-[10px] text-on-surface-variant">
                                <span>Tiến độ bài học: {item.progress_percent}%</span>
                                <span className="material-symbols-outlined text-[12px]">
                                  {materialIcon(item.material_type)}
                                </span>
                              </div>
                              <div className="h-1 w-full overflow-hidden rounded-full bg-surface-container">
                                <div
                                  className="h-full bg-primary"
                                  style={{ width: `${item.progress_percent}%` }}
                                />
                              </div>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        </aside>
      </div>

      <div className="fixed bottom-lg right-lg z-[100]">
        <button
          type="button"
          className="group flex h-14 w-14 items-center justify-center rounded-full bg-primary text-on-primary shadow-lg transition-all hover:scale-105 hover:shadow-2xl active:scale-95 disabled:opacity-40"
          disabled={!selectedItem || selectedItem.material_type === "video" || !selectedItem.has_file}
          onClick={() => {
            setActiveTab("ai");
            setAiOpen((open) => !open);
          }}
        >
          <span
            className="material-symbols-outlined !text-3xl transition-transform group-hover:rotate-12"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            auto_awesome
          </span>
        </button>

        {aiOpen && selectedItem && !selectedQuiz && (
          <div className="absolute bottom-20 right-0 flex h-[min(75vh,40rem)] w-[min(32rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest shadow-2xl">
            <div className="flex items-center justify-between bg-primary p-md text-white">
              <div className="flex items-center gap-sm">
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
                  auto_awesome
                </span>
                <span className="font-headline-sm !text-sm">Hỏi đáp tài liệu</span>
              </div>
              <button
                type="button"
                className="material-symbols-outlined rounded p-1 text-sm hover:bg-surface-container-lowest/10"
                onClick={() => setAiOpen(false)}
              >
                close
              </button>
            </div>
            <StudyChatPanel
              enrollmentId={enrollmentId}
              itemId={selectedItem.id}
              itemTitle={selectedItem.title}
              materialType={selectedItem.material_type}
              hasFile={selectedItem.has_file}
              variant="compact"
              onError={showError}
            />
          </div>
        )}
      </div>

      {reportOpen && selectedItem && (
        <ExamModalOverlay padded={false} panelClassName="overflow-hidden" onBackdropClick={() => setReportOpen(false)}>
          <div className="px-xl pb-md pt-xl">
            <div className="flex items-center justify-between">
              <h2 className="font-headline-md text-headline-md text-primary">Báo cáo lỗi bài giảng</h2>
              <button
                type="button"
                className="rounded-full p-xs transition-colors hover:bg-surface-container-high"
                onClick={() => setReportOpen(false)}
              >
                <span className="material-symbols-outlined text-on-surface-variant">close</span>
              </button>
            </div>
            <p className="mt-sm font-body-md text-on-surface-variant">{selectedItem.title}</p>
          </div>
          <div className="space-y-lg px-xl pb-xl">
            <textarea
              className="w-full resize-none rounded-xl border border-outline-variant bg-surface-container-low p-md font-body-md text-on-surface placeholder:text-on-surface-variant/50 focus:border-primary focus:ring-2 focus:ring-primary"
              maxLength={2000}
              placeholder="Mô tả lỗi hoặc vấn đề bạn gặp phải..."
              rows={6}
              value={reportContent}
              onChange={(event) => setReportContent(event.target.value)}
            />
          </div>
          <div className="flex items-center justify-end gap-md bg-surface-container-low px-xl py-lg">
            <Button
              type="button"
              className="rounded-xl px-xl py-md font-label-md text-primary hover:bg-surface-container-high"
              onClick={() => setReportOpen(false)}
            >
              Hủy
            </Button>
            <Button
              type="button"
              className="flex items-center gap-xs rounded-xl bg-primary px-xl py-md font-label-md text-on-primary shadow-lg disabled:opacity-50"
              disabled={isSubmittingReport || !reportContent.trim()}
              onClick={() => void handleSubmitReport()}
            >
              {isSubmittingReport ? "Đang gửi..." : "Gửi báo cáo"}
            </Button>
          </div>
        </ExamModalOverlay>
      )}
    </div>
  );
}

function QuizPanel({ item, enrollmentId }: { item: StudentStudyItem; enrollmentId: number }) {
  const isOpen = item.quiz_status === "open";

  return (
    <div className="mb-xxl rounded-xl border border-outline-variant bg-surface-container-low p-xl">
      <div className="mb-md flex items-center gap-sm text-primary">
        <span className="material-symbols-outlined text-[32px]">quiz</span>
        <h2 className="font-headline-lg text-headline-lg">{item.title}</h2>
      </div>
      <p className="mb-lg text-on-surface-variant">
        {item.description?.trim() || "Chưa có mô tả."}
      </p>
      <div className="mb-lg grid grid-cols-1 gap-md md:grid-cols-3">
        <InfoChip label="Trạng thái" value={item.quiz_status_label ?? "—"} />
        <InfoChip label="Lần làm bài" value={item.attempt_status_label ?? "Chưa bắt đầu"} />
        <InfoChip label="Thời lượng" value={item.duration_label ?? "—"} />
      </div>
      {isOpen ? (
        <Link
          href={`/hoc-vien/chuan-bi-kiem-tra?enrollment_id=${enrollmentId}&quiz_id=${item.quiz_id}`}
          className="inline-flex items-center gap-xs rounded-lg bg-primary px-lg py-md text-sm font-bold text-on-primary"
        >
          <span className="material-symbols-outlined text-[18px]">play_arrow</span>
          Bắt đầu làm bài
        </Link>
      ) : (
        <p className="text-sm text-on-surface-variant">Bài kiểm tra chưa mở. Vui lòng chờ giảng viên mở đề.</p>
      )}
    </div>
  );
}

function InfoChip({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-outline-variant bg-surface-container-lowest p-md">
      <p className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">{label}</p>
      <p className="mt-1 text-sm font-medium">{value}</p>
    </div>
  );
}
