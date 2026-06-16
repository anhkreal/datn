"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChapterCreateModal, type ChapterCreateFormValues } from "@/components/pages/lecturer/ChapterCreateModal";
import { QuizCreateModal, type QuizCreateFormValues } from "@/components/pages/lecturer/QuizCreateModal";
import { Button } from "@/components/ui/Button";
import { ToastStack } from "@/components/ui/ToastStack";
import { useToast } from "@/hooks/useToast";
import {
  createLecturerChapter,
  createLecturerChapterQuiz,
  deleteLecturerChapterQuiz,
  deleteLecturerMaterial,
  downloadLecturerMaterial,
  fetchLecturerTeachingCourse,
  updateLecturerChapterQuiz,
  uploadLecturerChapterMaterial,
} from "@/lib/api/lecturerTeachingCourses";
import type {
  LecturerChapterDetail,
  LecturerChapterQuiz,
  LecturerMaterialItem,
  LecturerTeachingCourse,
} from "@/lib/api/lecturerTeachingCourses.types";

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("vi-VN");
}

function documentIcon(materialType: string): { icon: string; className: string } {
  if (materialType === "pdf") {
    return { icon: "picture_as_pdf", className: "bg-red-100 text-error" };
  }
  return { icon: "article", className: "bg-blue-100 text-blue-600" };
}

function MaterialRow({
  item,
  onDelete,
  onError,
}: {
  item: LecturerMaterialItem;
  onDelete: (itemId: number) => void;
  onError: (message: string) => void;
}) {
  const isVideo = item.material_type === "video";
  const icon = isVideo
    ? { icon: "movie", className: "bg-indigo-100 text-indigo-600" }
    : documentIcon(item.material_type);

  const handleDownload = async () => {
    try {
      await downloadLecturerMaterial(
        item.download_url,
        item.file_name ?? item.title,
      );
    } catch (err) {
      onError(err instanceof Error ? err.message : "Không thể tải xuống học liệu.");
    }
  };

  return (
    <li className="flex items-center justify-between p-md hover:bg-surface-container-low rounded-xl border border-transparent hover:border-outline-variant transition-soft group">
      <button
        className="flex items-center gap-md flex-1 min-w-0 text-left"
        onClick={() => void handleDownload()}
        type="button"
      >
        <div className={`w-10 h-10 rounded flex items-center justify-center shrink-0 ${icon.className}`}>
          <span className="material-symbols-outlined">{icon.icon}</span>
        </div>
        <div className="min-w-0">
          <p className="font-body-md text-body-md text-on-surface font-medium truncate">
            {item.file_name ?? item.title}
          </p>
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            {isVideo && item.duration_label ? `${item.duration_label} • ` : ""}
            {item.file_size_label} • Đã tải lên: {formatDate(item.created_at)}
          </p>
        </div>
      </button>
      <button
        className="text-error opacity-0 group-hover:opacity-100 p-xs hover:bg-error-container rounded-full transition-all shrink-0"
        onClick={() => onDelete(item.id)}
        title="Xóa học liệu"
        type="button"
      >
        <span className="material-symbols-outlined">delete</span>
      </button>
    </li>
  );
}

function ChapterAccordion({
  chapter,
  courseId,
  isOpen,
  onToggle,
  onRefresh,
  onSuccess,
  onError,
  onOpenQuizModal,
  onEditQuiz,
  onDeleteQuiz,
}: {
  chapter: LecturerChapterDetail;
  courseId: number;
  isOpen: boolean;
  onToggle: () => void;
  onRefresh: () => void;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
  onOpenQuizModal: () => void;
  onEditQuiz: (quiz: LecturerChapterQuiz) => void;
  onDeleteQuiz: () => void;
}) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadLabel, setUploadLabel] = useState<string | null>(null);
  const documentInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (file: File, materialType?: "pdf" | "docx" | "video") => {
    setIsUploading(true);
    setUploadProgress(0);
    setUploadLabel("Đang chuẩn bị...");
    try {
      await uploadLecturerChapterMaterial(courseId, chapter.id, file, materialType, {
        onProgress: (percent, label) => {
          setUploadProgress(percent);
          if (label) {
            setUploadLabel(label);
          }
        },
      });
      onSuccess(
        materialType === "video"
          ? "Đã tải lên video."
          : "Đã tải lên tài liệu và tạo chỉ mục AI.",
      );
      onRefresh();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Không thể tải lên học liệu.");
    } finally {
      setIsUploading(false);
      setUploadProgress(null);
      setUploadLabel(null);
    }
  };

  const handleDelete = async (itemId: number) => {
    if (!window.confirm("Bạn có chắc muốn xóa học liệu này?")) return;
    try {
      await deleteLecturerMaterial(itemId);
      onSuccess("Đã xóa học liệu.");
      onRefresh();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Không thể xóa học liệu.");
    }
  };

  const hasContent =
    chapter.documents.length > 0 || chapter.videos.length > 0 || chapter.quiz !== null;

  return (
    <div
      className={`border border-outline-variant rounded-xl bg-surface-container-lowest overflow-hidden shadow-sm ${
        isOpen ? "accordion-open" : ""
      }`}
    >
      <button
        className="w-full bg-surface-container-high px-lg py-md flex items-center justify-between cursor-pointer group text-left"
        onClick={onToggle}
        type="button"
      >
        <div className="flex items-center gap-md">
          <span
            className="material-symbols-outlined text-primary transition-transform group-hover:rotate-90"
            style={{ transform: isOpen ? "rotate(90deg)" : undefined }}
          >
            keyboard_arrow_right
          </span>
          <span className="font-headline-sm text-headline-sm font-bold text-on-surface">
            {chapter.title}
          </span>
        </div>
        <div className="flex items-center gap-md">
          <span className="text-on-surface-variant font-label-md text-label-md">
            {String(chapter.material_count).padStart(2, "0")} Học liệu |{" "}
            {String(chapter.quiz_count).padStart(2, "0")} Bài tập | Kiểm tra{" "}
            {chapter.max_questions} câu
          </span>
          <span className="material-symbols-outlined text-outline">more_vert</span>
        </div>
      </button>

      {isOpen ? (
        <div className="accordion-content p-lg">
          <div className="flex flex-wrap gap-md mb-xl">
            <input
              accept=".pdf,.doc,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void handleUpload(file);
                event.target.value = "";
              }}
              ref={documentInputRef}
              type="file"
            />
            <input
              accept="video/*,.mp4,.webm,.mov"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void handleUpload(file, "video");
                event.target.value = "";
              }}
              ref={videoInputRef}
              type="file"
            />
            <button
              className="flex items-center gap-sm bg-primary text-white px-lg py-sm rounded-lg hover:bg-primary-container transition-soft font-label-md text-label-md shadow-sm disabled:opacity-60"
              disabled={isUploading}
              onClick={() => documentInputRef.current?.click()}
              type="button"
            >
              <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
                upload_file
              </span>
              {isUploading && uploadProgress !== null
                ? `${uploadLabel ?? "Đang tải tài liệu"} (${uploadProgress}%)`
                : "Tải lên tài liệu chữ (PDF/DOCX)"}
            </button>
            <button
              className="flex items-center gap-sm bg-primary-container text-white px-lg py-sm rounded-lg hover:opacity-90 transition-soft font-label-md text-label-md shadow-sm disabled:opacity-60"
              disabled={isUploading}
              onClick={() => videoInputRef.current?.click()}
              type="button"
            >
              <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
                video_call
              </span>
              {isUploading && uploadProgress !== null
                ? `${uploadLabel ?? "Đang tải video"} (${uploadProgress}%)`
                : "Tải lên Video bài giảng"}
            </button>
            {!chapter.quiz ? (
              <button
                className="flex items-center gap-sm bg-tertiary-container text-on-tertiary-container px-lg py-sm rounded-lg hover:opacity-90 transition-soft font-label-md text-label-md shadow-sm border border-on-tertiary-container/20"
                onClick={onOpenQuizModal}
                type="button"
              >
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
                  quiz
                </span>
                Tạo bài Quiz mới
              </button>
            ) : null}
          </div>

          {isUploading && uploadProgress !== null ? (
            <div className="mb-lg">
              <div className="h-2 rounded-full bg-surface-container-high overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-200"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
              <p className="text-body-sm text-on-surface-variant mt-xs">
                {uploadLabel ?? "Đang xử lý..."} — vui lòng không đóng trang.
              </p>
            </div>
          ) : null}

          {!hasContent ? (
            <p className="text-on-surface-variant font-body-sm italic">
              Chưa có dữ liệu học liệu được tải lên cho chương này.
            </p>
          ) : (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-xl">
                <div className="space-y-md">
                  <div className="flex items-center gap-sm pb-xs border-b border-outline-variant">
                    <span className="material-symbols-outlined text-primary">description</span>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface">Tài liệu chữ</h3>
                  </div>
                  {chapter.documents.length === 0 ? (
                    <p className="text-on-surface-variant font-body-sm italic">Chưa có tài liệu chữ.</p>
                  ) : (
                    <ul className="space-y-sm">
                      {chapter.documents.map((item) => (
                        <MaterialRow item={item} key={item.id} onDelete={handleDelete} onError={onError} />
                      ))}
                    </ul>
                  )}
                </div>

                <div className="space-y-md">
                  <div className="flex items-center gap-sm pb-xs border-b border-outline-variant">
                    <span className="material-symbols-outlined text-primary">play_circle</span>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface">Video bài giảng</h3>
                  </div>
                  {chapter.videos.length === 0 ? (
                    <p className="text-on-surface-variant font-body-sm italic">Chưa có video bài giảng.</p>
                  ) : (
                    <ul className="space-y-sm">
                      {chapter.videos.map((item) => (
                        <MaterialRow item={item} key={item.id} onDelete={handleDelete} onError={onError} />
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {chapter.quiz ? (
                <div className="mt-xl space-y-md">
                  <div className="flex items-center gap-sm pb-xs border-b border-outline-variant">
                    <span className="material-symbols-outlined text-primary">quiz</span>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface">Bài kiểm tra (Quiz)</h3>
                  </div>
                  <div className="bg-surface-container rounded-xl p-md flex items-center justify-between border border-outline-variant/50 group">
                    <div className="flex items-center gap-md min-w-0">
                      <div className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-on-secondary-container">assignment</span>
                      </div>
                      <div className="min-w-0">
                        <p className="font-body-md text-body-md text-on-surface font-semibold truncate">
                          {chapter.quiz.title}
                        </p>
                        <p className="font-body-sm text-body-sm text-on-surface-variant">
                          {(() => {
                            const bank =
                              chapter.quiz.bank_question_count ?? chapter.quiz.total_questions;
                            const exam =
                              chapter.quiz.exam_question_count ?? chapter.max_questions;
                            return bank > exam
                              ? `Ngân hàng ${bank} câu • Kiểm tra ${exam} câu`
                              : `${exam} câu hỏi`;
                          })()}
                          {" • "}
                          Thời gian: {chapter.quiz.duration_minutes} phút
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-sm shrink-0">
                      <span
                        className={`px-md py-xs text-[12px] font-bold rounded-full uppercase tracking-wider ${
                          chapter.quiz.status === "open"
                            ? "bg-green-100 text-green-800"
                            : "bg-surface-container-highest text-on-surface-variant"
                        }`}
                      >
                        {chapter.quiz.status_label}
                      </span>
                      <button
                        className="text-primary p-xs hover:bg-primary/10 rounded-full transition-all"
                        onClick={() => onEditQuiz(chapter.quiz!)}
                        title="Chỉnh sửa Quiz"
                        type="button"
                      >
                        <span className="material-symbols-outlined">edit</span>
                      </button>
                      <button
                        className="text-error p-xs hover:bg-error-container rounded-full transition-all"
                        onClick={() => void onDeleteQuiz()}
                        title="Xóa Quiz"
                        type="button"
                      >
                        <span className="material-symbols-outlined">delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : null}
            </>
          )}
        </div>
      ) : null}
    </div>
  );
}

export function LecturerHocLieuDetailContent() {
  const params = useParams<{ courseId: string }>();
  const courseId = Number(params.courseId);
  const { toasts, showSuccess, showError, dismiss } = useToast();

  const [course, setCourse] = useState<LecturerTeachingCourse | null>(null);
  const [semesterLabel, setSemesterLabel] = useState<string | null>(null);
  const [chapters, setChapters] = useState<LecturerChapterDetail[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreatingChapter, setIsCreatingChapter] = useState(false);
  const [isChapterModalOpen, setIsChapterModalOpen] = useState(false);
  const [openChapterIds, setOpenChapterIds] = useState<number[]>([]);
  const [quizModalChapter, setQuizModalChapter] = useState<{
    id: number;
    title: string;
    examQuestionCount: number | null;
  } | null>(null);
  const [quizEditModal, setQuizEditModal] = useState<{
    chapterId: number;
    chapterTitle: string;
    quiz: LecturerChapterQuiz;
    examQuestionCount: number;
  } | null>(null);
  const [isCreatingQuiz, setIsCreatingQuiz] = useState(false);
  const [isUpdatingQuiz, setIsUpdatingQuiz] = useState(false);
  const [quizUploadProgress, setQuizUploadProgress] = useState<number | null>(null);

  const isValidCourseId = Number.isFinite(courseId) && courseId > 0;

  const loadDetail = useCallback(
    async (options?: { silent?: boolean }) => {
      if (!isValidCourseId) return;
      if (!options?.silent) {
        setIsLoading(true);
      }
      try {
        const data = await fetchLecturerTeachingCourse(courseId);
        setCourse(data.course);
        setSemesterLabel(data.semester_label);
        setChapters(data.chapters);
        setOpenChapterIds((current) => {
          if (current.length > 0) {
            return current.filter((id) => data.chapters.some((chapter) => chapter.id === id));
          }
          return data.chapters[0] ? [data.chapters[0].id] : [];
        });
      } catch (err) {
        showError(err instanceof Error ? err.message : "Không thể tải chi tiết học liệu.");
        setCourse(null);
      } finally {
        if (!options?.silent) {
          setIsLoading(false);
        }
      }
    },
    [courseId, isValidCourseId, showError],
  );

  useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  const handleCreateChapter = async (values: ChapterCreateFormValues) => {
    setIsCreatingChapter(true);
    try {
      const created = await createLecturerChapter(courseId, {
        title: values.title,
        max_questions: values.maxQuestions,
      });
      showSuccess("Đã thêm chương mới.");
      setOpenChapterIds((current) => [...current, created.id]);
      await loadDetail({ silent: true });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Không thể thêm chương.";
      showError(message);
      throw err instanceof Error ? err : new Error(message);
    } finally {
      setIsCreatingChapter(false);
    }
  };

  const toggleChapter = (chapterId: number) => {
    setOpenChapterIds((current) =>
      current.includes(chapterId)
        ? current.filter((id) => id !== chapterId)
        : [...current, chapterId],
    );
  };

  const handleCreateQuiz = async (values: QuizCreateFormValues) => {
    if (!quizModalChapter) return;
    setIsCreatingQuiz(true);
    setQuizUploadProgress(0);
    try {
      if (!values.file) {
        throw new Error("Vui lòng chọn file CSV câu hỏi.");
      }
      const result = await createLecturerChapterQuiz(
        courseId,
        quizModalChapter.id,
        {
          title: values.title,
          duration_minutes: values.durationMinutes,
          is_proctored: values.isProctored,
          exam_question_count: values.examQuestionCount,
          file: values.file,
        },
        { onProgress: setQuizUploadProgress },
      );
      showSuccess(
        `Đã tạo Quiz "${result.quiz.title}" — ngân hàng ${result.bank_question_count ?? result.imported_count} câu, mỗi lần kiểm tra ${result.exam_question_count ?? result.quiz.exam_question_count} câu.`,
      );
      if (result.warning) {
        showError(result.warning);
      }
      setOpenChapterIds((current) =>
        current.includes(quizModalChapter.id) ? current : [...current, quizModalChapter.id],
      );
      await loadDetail({ silent: true });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Không thể tạo Quiz.";
      showError(message);
      throw err instanceof Error ? err : new Error(message);
    } finally {
      setIsCreatingQuiz(false);
      setQuizUploadProgress(null);
    }
  };

  const handleUpdateQuiz = async (values: QuizCreateFormValues) => {
    if (!quizEditModal) return;
    setIsUpdatingQuiz(true);
    setQuizUploadProgress(values.file ? 0 : null);
    try {
      const result = await updateLecturerChapterQuiz(
        courseId,
        quizEditModal.chapterId,
        {
          title: values.title,
          duration_minutes: values.durationMinutes,
          is_proctored: values.isProctored,
          exam_question_count: values.examQuestionCount,
          file: values.file ?? null,
        },
        values.file ? { onProgress: setQuizUploadProgress } : undefined,
      );
      showSuccess(`Đã cập nhật Quiz "${result.quiz.title}".`);
      if (result.warning) {
        showError(result.warning);
      }
      await loadDetail({ silent: true });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Không thể cập nhật Quiz.";
      showError(message);
      throw err instanceof Error ? err : new Error(message);
    } finally {
      setIsUpdatingQuiz(false);
      setQuizUploadProgress(null);
    }
  };

  const handleDeleteQuiz = async (chapterId: number, quizTitle: string) => {
    if (!window.confirm(`Bạn có chắc muốn xóa Quiz "${quizTitle}"?`)) return;
    try {
      await deleteLecturerChapterQuiz(courseId, chapterId);
      showSuccess("Đã xóa Quiz.");
      await loadDetail({ silent: true });
    } catch (err) {
      showError(err instanceof Error ? err.message : "Không thể xóa Quiz.");
    }
  };

  if (!isValidCourseId) {
    return (
      <div className="p-lg text-error">
        Mã khóa học không hợp lệ.{" "}
        <Link className="underline" href="/giang-vien/hoc-lieu">
          Quay lại danh sách
        </Link>
      </div>
    );
  }

  if (isLoading) {
    return <div className="p-lg text-on-surface-variant">Đang tải chi tiết học liệu...</div>;
  }

  if (!course) {
    return (
      <div className="p-lg text-error">
        Không tìm thấy khóa học hoặc bạn không có quyền truy cập.{" "}
        <Link className="underline" href="/giang-vien/hoc-lieu">
          Quay lại danh sách
        </Link>
      </div>
    );
  }

  return (
    <>
      <nav className="flex items-center gap-xs text-body-sm text-on-surface-variant mb-lg">
        <Link className="hover:text-primary transition-colors" href="/giang-vien/hoc-lieu">
          Quản lý học liệu
        </Link>
        <span className="material-symbols-outlined text-sm">chevron_right</span>
        <span className="text-on-surface font-medium">Cấu hình nội dung chi tiết</span>
      </nav>

      <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-lg flex flex-col md:flex-row md:items-center justify-between mb-xl">
        <div>
          <h2 className="text-primary font-headline-md text-headline-md font-bold tracking-tight">
            {course.display_title}
          </h2>
          <div className="flex items-center gap-sm mt-xs text-on-surface-variant font-body-sm">
            <span className="material-symbols-outlined text-[18px]">school</span>
            <span>Mã học phần: {course.subject_code}</span>
          </div>
        </div>
        <div className="mt-md md:mt-0 flex flex-col items-end">
          {semesterLabel ? (
            <span className="px-md py-xs bg-surface-container-high rounded-full font-label-md text-primary font-semibold border border-primary/20">
              {semesterLabel}
            </span>
          ) : null}
          <p className="text-on-surface-variant font-body-sm mt-xs">
            Cập nhật lần cuối: {formatDate(course.updated_at)}
          </p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-md mb-lg">
        <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
          Chương và học liệu
        </h1>
        <Button
          className="bg-primary text-white flex items-center gap-sm px-lg py-sm rounded-lg hover:bg-primary-container transition-soft font-label-md shadow-md shrink-0"
          onClick={() => setIsChapterModalOpen(true)}
          type="button"
        >
          <span className="material-symbols-outlined">add_circle</span>
          Thêm chương mới
        </Button>
      </div>

      <div className="space-y-md">
        {chapters.length === 0 ? (
          <div className="border border-outline-variant rounded-xl bg-surface-container-lowest p-xl text-center text-on-surface-variant">
            Chưa có chương học nào.{" "}
            <button
              className="text-primary font-semibold underline"
              onClick={() => setIsChapterModalOpen(true)}
              type="button"
            >
              Thêm chương mới
            </button>{" "}
            để bắt đầu tải học liệu.
          </div>
        ) : (
          chapters.map((chapter) => (
            <ChapterAccordion
              chapter={chapter}
              courseId={courseId}
              isOpen={openChapterIds.includes(chapter.id)}
              key={chapter.id}
              onError={showError}
              onOpenQuizModal={() =>
                setQuizModalChapter({
                  id: chapter.id,
                  title: chapter.title,
                  examQuestionCount: chapter.max_questions,
                })
              }
              onEditQuiz={(quiz) =>
                setQuizEditModal({
                  chapterId: chapter.id,
                  chapterTitle: chapter.title,
                  quiz,
                  examQuestionCount: quiz.exam_question_count ?? chapter.max_questions,
                })
              }
              onDeleteQuiz={() => void handleDeleteQuiz(chapter.id, chapter.quiz!.title)}
              onRefresh={() => void loadDetail({ silent: true })}
              onSuccess={showSuccess}
              onToggle={() => toggleChapter(chapter.id)}
            />
          ))
        )}
      </div>

      <ChapterCreateModal
        isSubmitting={isCreatingChapter}
        onClose={() => setIsChapterModalOpen(false)}
        onSubmit={handleCreateChapter}
        open={isChapterModalOpen}
      />

      <QuizCreateModal
        chapterTitle={quizModalChapter?.title ?? ""}
        initialExamQuestionCount={quizModalChapter?.examQuestionCount}
        isSubmitting={isCreatingQuiz}
        onClose={() => setQuizModalChapter(null)}
        onSubmit={handleCreateQuiz}
        open={quizModalChapter !== null}
        uploadProgress={quizUploadProgress}
      />

      <QuizCreateModal
        chapterTitle={quizEditModal?.chapterTitle ?? ""}
        initialValues={
          quizEditModal
            ? {
                title: quizEditModal.quiz.title,
                durationMinutes: quizEditModal.quiz.duration_minutes,
                isProctored: quizEditModal.quiz.is_proctored,
                examQuestionCount: quizEditModal.examQuestionCount,
              }
            : null
        }
        isSubmitting={isUpdatingQuiz}
        mode="edit"
        onClose={() => setQuizEditModal(null)}
        onSubmit={handleUpdateQuiz}
        open={quizEditModal !== null}
        uploadProgress={quizUploadProgress}
      />

      <ToastStack onDismiss={dismiss} toasts={toasts} />
    </>
  );
}
