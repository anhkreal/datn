"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { QuizItemAnalysisModal } from "@/components/pages/lecturer/QuizItemAnalysisModal";
import { QuestionEditModal } from "@/components/pages/lecturer/QuestionEditModal";
import { QuestionListModal } from "@/components/pages/lecturer/QuestionListModal";
import { QuizScheduleModal, formatSchedule } from "@/components/pages/lecturer/QuizScheduleModal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ToastStack } from "@/components/ui/ToastStack";
import { useToast } from "@/hooks/useToast";
import { fetchLecturerCourseSections } from "@/lib/api/lecturerCourseSections";
import type { LecturerCourseSection } from "@/lib/api/lecturerCourseSections.types";
import {
  deleteQuestionDetail,
  fetchCourseSectionQuestionBank,
  fetchQuestionDetail,
  fetchQuizQuestions,
  fetchTeachingCourseQuestionBank,
  updateChapterExamCount,
  updateQuestionDetail,
  updateQuizSchedule,
} from "@/lib/api/lecturerQuestionBank";
import type {
  QuestionBankChapter,
  QuestionBankQuestionDetail,
  QuestionBankQuestionSummary,
  QuestionBankQuizSchedule,
  QuestionBankSectionChapter,
} from "@/lib/api/lecturerQuestionBank.types";
import { fetchLecturerTeachingCourses } from "@/lib/api/lecturerTeachingCourses";
import type { LecturerTeachingCourse } from "@/lib/api/lecturerTeachingCourses.types";

type TabMode = "teaching" | "section";

function formatDateTime(value: string | null): string {
  return formatSchedule(value);
}

export function LecturerNganHangCauHoiContent() {
  const { toasts, showSuccess, showError, dismiss } = useToast();

  const [tab, setTab] = useState<TabMode>("teaching");
  const [courses, setCourses] = useState<LecturerTeachingCourse[]>([]);
  const [sections, setSections] = useState<LecturerCourseSection[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null);
  const [selectedSectionId, setSelectedSectionId] = useState<number | null>(null);

  const [teachingChapters, setTeachingChapters] = useState<QuestionBankChapter[]>([]);
  const [sectionChapters, setSectionChapters] = useState<QuestionBankSectionChapter[]>([]);
  const [courseHeader, setCourseHeader] = useState<{ title: string; subject_code: string } | null>(null);
  const [sectionHeader, setSectionHeader] = useState<{ code: string; subject_code: string; subject_name: string } | null>(null);

  const [selectedQuizId, setSelectedQuizId] = useState<number | null>(null);
  const [questionListOpen, setQuestionListOpen] = useState(false);
  const [questions, setQuestions] = useState<QuestionBankQuestionSummary[]>([]);
  const [questionMeta, setQuestionMeta] = useState<{ title: string; bank: number; exam: number } | null>(null);
  const [questionSearch, setQuestionSearch] = useState("");
  const [questionPage, setQuestionPage] = useState(1);
  const [questionTotalPages, setQuestionTotalPages] = useState(1);

  const [examCountDrafts, setExamCountDrafts] = useState<Record<number, string>>({});
  const [editingQuestion, setEditingQuestion] = useState<QuestionBankQuestionDetail | null>(null);
  const [scheduleQuiz, setScheduleQuiz] = useState<QuestionBankQuizSchedule | null>(null);
  const [analysisQuiz, setAnalysisQuiz] = useState<{ id: number; title: string } | null>(null);

  const [isLoadingCatalog, setIsLoadingCatalog] = useState(true);
  const [isLoadingBank, setIsLoadingBank] = useState(false);
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(false);
  const [isSavingQuestion, setIsSavingQuestion] = useState(false);
  const [isSavingSchedule, setIsSavingSchedule] = useState(false);
  const [savingExamChapterId, setSavingExamChapterId] = useState<number | null>(null);

  useEffect(() => {
    void Promise.all([
      fetchLecturerTeachingCourses({ page_size: 100 }),
      fetchLecturerCourseSections({ page_size: 100 }),
    ])
      .then(([courseData, sectionData]) => {
        setCourses(courseData.results);
        setSections(sectionData.results);
        if (courseData.results[0]) setSelectedCourseId(courseData.results[0].id);
        if (sectionData.results[0]) setSelectedSectionId(sectionData.results[0].id);
      })
      .catch(() => showError("Không thể tải danh sách khóa học / lớp học phần."))
      .finally(() => setIsLoadingCatalog(false));
  }, [showError]);

  const loadTeachingBank = useCallback(async () => {
    if (!selectedCourseId) return;
    setIsLoadingBank(true);
    try {
      const data = await fetchTeachingCourseQuestionBank(selectedCourseId);
      setCourseHeader({ title: data.course.title, subject_code: data.course.subject_code });
      setTeachingChapters(data.chapters);
      const drafts: Record<number, string> = {};
      for (const chapter of data.chapters) {
        drafts[chapter.id] = String(chapter.max_questions);
      }
      setExamCountDrafts(drafts);
    } catch (err) {
      showError(err instanceof Error ? err.message : "Không thể tải ngân hàng câu hỏi.");
      setTeachingChapters([]);
    } finally {
      setIsLoadingBank(false);
    }
  }, [selectedCourseId, showError]);

  const loadSectionBank = useCallback(async () => {
    if (!selectedSectionId) return;
    setIsLoadingBank(true);
    try {
      const data = await fetchCourseSectionQuestionBank(selectedSectionId);
      setSectionHeader({
        code: data.section.code,
        subject_code: data.section.subject_code,
        subject_name: data.section.subject_name,
      });
      setSectionChapters(data.chapters);
    } catch (err) {
      showError(err instanceof Error ? err.message : "Không thể tải lịch Quiz lớp học phần.");
      setSectionChapters([]);
    } finally {
      setIsLoadingBank(false);
    }
  }, [selectedSectionId, showError]);

  useEffect(() => {
    if (tab === "teaching") {
      void loadTeachingBank();
    } else {
      void loadSectionBank();
    }
  }, [tab, loadTeachingBank, loadSectionBank]);

  const loadQuestions = useCallback(
    async (quizId: number, page = 1) => {
      setIsLoadingQuestions(true);
      try {
        const data = await fetchQuizQuestions(quizId, {
          q: questionSearch,
          page,
          page_size: 10,
        });
        setQuestions(data.results);
        setQuestionMeta({
          title: data.quiz.title,
          bank: data.quiz.bank_question_count,
          exam: data.quiz.exam_question_count,
        });
        setQuestionPage(data.page);
        setQuestionTotalPages(data.total_pages);
      } catch (err) {
        showError(err instanceof Error ? err.message : "Không thể tải danh sách câu hỏi.");
        setQuestions([]);
      } finally {
        setIsLoadingQuestions(false);
      }
    },
    [questionSearch, showError],
  );

  useEffect(() => {
    if (questionListOpen && selectedQuizId) {
      void loadQuestions(selectedQuizId, questionPage);
    }
  }, [questionListOpen, selectedQuizId, questionPage, loadQuestions]);

  const openQuestionList = (quiz: {
    id: number;
    title: string;
    bank_question_count: number;
    exam_question_count: number;
  }) => {
    setSelectedQuizId(quiz.id);
    setQuestionPage(1);
    setQuestionSearch("");
    setQuestionMeta({
      title: quiz.title,
      bank: quiz.bank_question_count,
      exam: quiz.exam_question_count,
    });
    setQuestionListOpen(true);
  };

  const closeQuestionList = () => {
    setQuestionListOpen(false);
    setSelectedQuizId(null);
    setQuestions([]);
    setQuestionMeta(null);
  };

  const handleSaveExamCount = async (chapterId: number) => {
    if (!selectedCourseId) return;
    const value = Number(examCountDrafts[chapterId]);
    if (!Number.isFinite(value) || value < 1 || value > 500) {
      showError("Số câu kiểm tra phải từ 1 đến 500.");
      return;
    }
    setSavingExamChapterId(chapterId);
    try {
      await updateChapterExamCount(selectedCourseId, chapterId, value);
      showSuccess("Đã cập nhật số câu kiểm tra.");
      await loadTeachingBank();
      if (selectedQuizId) await loadQuestions(selectedQuizId, questionPage);
    } catch (err) {
      showError(err instanceof Error ? err.message : "Không thể cập nhật số câu kiểm tra.");
    } finally {
      setSavingExamChapterId(null);
    }
  };

  const handleOpenQuestion = async (questionId: number) => {
    try {
      const detail = await fetchQuestionDetail(questionId);
      setEditingQuestion(detail);
    } catch (err) {
      showError(err instanceof Error ? err.message : "Không thể tải chi tiết câu hỏi.");
    }
  };

  const handleDeleteQuestion = async (questionId: number) => {
    if (!window.confirm("Bạn có chắc muốn xóa câu hỏi này?")) return;
    try {
      await deleteQuestionDetail(questionId);
      showSuccess("Đã xóa câu hỏi.");
      if (selectedQuizId) {
        await loadQuestions(selectedQuizId, questionPage);
        await loadTeachingBank();
      }
    } catch (err) {
      showError(err instanceof Error ? err.message : "Không thể xóa câu hỏi.");
    }
  };

  const handleSaveSchedule = async (values: {
    section_id: number;
    open_at: string | null;
    close_at: string | null;
    max_attempts: number;
    weight: number;
  }) => {
    if (!scheduleQuiz) return;
    setIsSavingSchedule(true);
    try {
      await updateQuizSchedule(scheduleQuiz.id, values);
      showSuccess("Đã cập nhật cấu hình Quiz.");
      await loadSectionBank();
    } catch (err) {
      showError(err instanceof Error ? err.message : "Không thể cập nhật cấu hình Quiz.");
      throw err;
    } finally {
      setIsSavingSchedule(false);
    }
  };

  return (
    <>
      <div className="max-w-container-max mx-auto space-y-lg">
        <div className="flex flex-col gap-md md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="font-headline-lg text-headline-lg text-primary tracking-tight">
              Ngân hàng câu hỏi &amp; Đề thi
            </h1>
            <p className="text-body-md text-on-surface-variant mt-xs">
              Câu hỏi theo khóa giảng dạy và cấu hình quiz theo lớp.
            </p>
          </div>
          <div className="inline-flex rounded-lg border border-outline-variant overflow-hidden">
            <button
              className={`px-lg py-sm text-body-sm font-semibold transition-colors ${
                tab === "teaching" ? "bg-primary text-on-primary" : "bg-surface-container-lowest text-on-surface"
              }`}
              onClick={() => setTab("teaching")}
              type="button"
            >
              Theo khóa giảng dạy
            </button>
            <button
              className={`px-lg py-sm text-body-sm font-semibold transition-colors ${
                tab === "section" ? "bg-primary text-on-primary" : "bg-surface-container-lowest text-on-surface"
              }`}
              onClick={() => setTab("section")}
              type="button"
            >
              Theo lớp học phần
            </button>
          </div>
        </div>

        {tab === "teaching" ? (
          <div className="space-y-lg">
            <div className="flex flex-col md:flex-row gap-md md:items-end">
              <label className="flex-1 block">
                <span className="font-label-md text-label-md text-on-surface-variant mb-xs block">Khóa giảng dạy</span>
                <select
                  className="w-full px-md py-sm border border-outline-variant rounded-lg text-body-sm bg-surface-container-lowest"
                  disabled={isLoadingCatalog}
                  onChange={(event) => {
                    setSelectedCourseId(Number(event.target.value));
                    closeQuestionList();
                  }}
                  value={selectedCourseId ?? ""}
                >
                  {courses.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.subject_code} — {course.display_title || course.title}
                    </option>
                  ))}
                </select>
              </label>
              {selectedCourseId ? (
                <Link
                  className="inline-flex items-center gap-sm px-lg py-sm rounded-lg border border-outline-variant hover:bg-surface-container-high text-body-sm font-semibold text-primary shrink-0"
                  href={`/giang-vien/hoc-lieu/${selectedCourseId}`}
                >
                  <span className="material-symbols-outlined text-[18px]">folder_open</span>
                  Quản lý học liệu / tạo Quiz
                </Link>
              ) : null}
            </div>

            {courseHeader ? (
              <p className="text-body-sm text-on-surface-variant">
                {courseHeader.title} | Mã học phần: {courseHeader.subject_code}
              </p>
            ) : null}

            {isLoadingBank ? (
              <p className="text-on-surface-variant">Đang tải...</p>
            ) : teachingChapters.length === 0 ? (
              <div className="border border-outline-variant rounded-xl p-xl text-center text-on-surface-variant">
                Chưa có chương hoặc Quiz nào. Tạo Quiz tại trang Học liệu trước.
              </div>
            ) : (
              <div className="space-y-md">
                {teachingChapters.map((chapter) => (
                  <div
                    className="border border-outline-variant rounded-xl bg-surface-container-lowest overflow-hidden shadow-sm"
                    key={chapter.id}
                  >
                    <div className="bg-surface-container-high px-lg py-md border-b border-outline-variant/50 font-headline-sm text-headline-sm font-bold text-on-surface">
                      {chapter.title}
                    </div>
                    <div className="p-lg space-y-md">
                      {chapter.quiz ? (
                        <div className="flex flex-col gap-md p-md bg-surface-container-low rounded-xl border border-outline-variant/20">
                          <div className="flex items-start justify-between gap-md">
                            <div>
                              <p className="font-body-md font-semibold text-on-surface">{chapter.quiz.title}</p>
                              <p className="text-body-sm text-on-surface-variant mt-xs">
                                Ngân hàng {chapter.quiz.bank_question_count} câu • Kiểm tra{" "}
                                {chapter.quiz.exam_question_count} câu • {chapter.quiz.duration_minutes} phút
                              </p>
                            </div>
                            <span
                              className={`px-md py-xs text-[12px] font-bold rounded-full uppercase ${
                                chapter.quiz.status === "open"
                                  ? "bg-green-100 text-green-800"
                                  : "bg-surface-container-highest text-on-surface-variant"
                              }`}
                            >
                              {chapter.quiz.status_label}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-end gap-md">
                            <label className="block">
                              <span className="text-body-sm text-on-surface-variant mb-xs block">
                                Số câu kiểm tra
                              </span>
                              <Input
                                className="w-[120px] px-md py-sm border border-outline-variant rounded-lg text-body-sm"
                                max={500}
                                min={1}
                                onChange={(event) =>
                                  setExamCountDrafts((current) => ({
                                    ...current,
                                    [chapter.id]: event.target.value,
                                  }))
                                }
                                type="number"
                                value={examCountDrafts[chapter.id] ?? String(chapter.max_questions)}
                              />
                            </label>
                            <Button
                              className="px-md py-sm rounded-lg border border-outline-variant text-body-sm"
                              disabled={savingExamChapterId === chapter.id}
                              onClick={() => void handleSaveExamCount(chapter.id)}
                              type="button"
                            >
                              {savingExamChapterId === chapter.id ? "Đang lưu..." : "Lưu"}
                            </Button>
                            <Button
                              className="px-md py-sm rounded-lg bg-primary text-on-primary text-body-sm font-semibold"
                              onClick={() => openQuestionList(chapter.quiz!)}
                              type="button"
                            >
                              Xem danh sách câu hỏi
                            </Button>
                            <Button
                              className="px-md py-sm rounded-lg border border-outline-variant text-body-sm"
                              onClick={() =>
                                setAnalysisQuiz({
                                  id: chapter.quiz!.id,
                                  title: chapter.quiz!.title,
                                })
                              }
                              type="button"
                            >
                              Phân tích câu hỏi
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-body-sm text-on-surface-variant italic">
                          Chưa có Quiz.{" "}
                          <Link className="text-primary font-semibold underline" href={`/giang-vien/hoc-lieu/${selectedCourseId}`}>
                            Tạo tại Học liệu
                          </Link>
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-lg">
            <div className="flex flex-col md:flex-row gap-md md:items-end">
              <label className="flex-1 block min-w-0">
                <span className="font-label-md text-label-md text-on-surface-variant mb-xs block">
                  Lớp học phần
                </span>
                <select
                  className="w-full min-w-0 px-md py-sm border border-outline-variant rounded-lg text-body-sm bg-surface-container-lowest text-on-surface appearance-none"
                  disabled={isLoadingCatalog || sections.length === 0}
                  onChange={(event) => {
                    const value = Number(event.target.value);
                    setSelectedSectionId(Number.isFinite(value) && value > 0 ? value : null);
                  }}
                  value={selectedSectionId ?? ""}
                >
                  {sections.length === 0 ? (
                    <option value="">Chưa có lớp học phần</option>
                  ) : (
                    sections.map((section) => (
                      <option key={section.id} value={section.id}>
                        {section.code} — {section.subject_code} ({section.semester_name})
                      </option>
                    ))
                  )}
                </select>
              </label>
            </div>

            {sectionHeader ? (
              <p className="text-body-md text-on-surface-variant">
                {sectionHeader.subject_name} | Mã lớp: {sectionHeader.code} | Mã HP: {sectionHeader.subject_code}
              </p>
            ) : null}

            {isLoadingBank ? (
              <p className="text-on-surface-variant">Đang tải...</p>
            ) : !selectedSectionId ? (
              <div className="border border-outline-variant rounded-xl p-xl text-center text-on-surface-variant">
                Chọn lớp học phần để cấu hình lịch mở/khóa Quiz.
              </div>
            ) : sectionChapters.length === 0 ? (
              <div className="border border-outline-variant rounded-xl p-xl text-center text-on-surface-variant">
                Lớp này chưa có Quiz nào được tạo từ khóa giảng dạy liên kết.
              </div>
            ) : (
              <div className="space-y-md">
                {sectionChapters.map((chapter) => (
                  <div
                    className="border border-outline-variant rounded-xl bg-surface-container-lowest overflow-hidden shadow-sm"
                    key={chapter.id}
                  >
                    <div className="bg-surface-container-high px-lg py-md border-b border-outline-variant/50 font-headline-sm text-headline-sm font-bold text-on-surface">
                      {chapter.title}
                    </div>
                    <div className="p-lg">
                      <div className="flex flex-col gap-md p-md bg-surface-container-low rounded-xl border border-outline-variant/20">
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-md">
                          <div className="flex items-center gap-md min-w-0">
                            <div className="w-10 h-10 rounded-full bg-secondary-container/20 flex items-center justify-center shrink-0">
                              <span className="material-symbols-outlined text-secondary">quiz</span>
                            </div>
                            <div className="min-w-0">
                              <p className="font-body-md font-semibold text-on-surface">
                                Quiz {chapter.quiz.quiz_index}: {chapter.quiz.title}
                              </p>
                              <p
                                className={`text-[12px] font-bold uppercase ${
                                  chapter.quiz.status === "open" ? "text-green-700" : "text-on-surface-variant"
                                }`}
                              >
                                {chapter.quiz.status_label}
                                {chapter.quiz.weight ? ` · Trọng số ${chapter.quiz.weight}` : ""}
                              </p>
                            </div>
                          </div>

                          <div className="text-body-sm text-on-surface-variant sm:text-right shrink-0">
                            <p>
                              Mở:{" "}
                              <span className="text-on-surface font-semibold">
                                {formatDateTime(chapter.quiz.open_at)}
                              </span>
                            </p>
                            <p className="mt-xs">
                              Đóng:{" "}
                              <span className="text-on-surface font-semibold">
                                {formatDateTime(chapter.quiz.close_at)}
                              </span>
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-sm">
                          <Button
                            className="px-md py-sm rounded-lg border border-outline-variant text-body-sm flex items-center gap-sm"
                            onClick={() => setScheduleQuiz(chapter.quiz)}
                            type="button"
                          >
                            <span className="material-symbols-outlined text-[18px]">edit_calendar</span>
                            Cấu hình Quiz
                          </Button>
                          <Button
                            className="px-md py-sm rounded-lg bg-primary text-on-primary text-body-sm font-semibold flex items-center gap-sm"
                            onClick={() => {
                              const linkedCourse = courses.find((course) =>
                                sections.some(
                                  (section) =>
                                    section.id === selectedSectionId &&
                                    section.subject_code === course.subject_code,
                                ),
                              );
                              if (linkedCourse) setSelectedCourseId(linkedCourse.id);
                              openQuestionList(chapter.quiz);
                            }}
                            type="button"
                          >
                            <span className="material-symbols-outlined text-[18px]">edit_note</span>
                            Danh sách câu hỏi
                          </Button>
                          <Button
                            className="px-md py-sm rounded-lg border border-outline-variant text-body-sm"
                            onClick={() =>
                              setAnalysisQuiz({
                                id: chapter.quiz.id,
                                title: chapter.quiz.title,
                              })
                            }
                            type="button"
                          >
                            Phân tích câu hỏi
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <QuestionListModal
        bankCount={questionMeta?.bank ?? 0}
        examCount={questionMeta?.exam ?? 0}
        isLoading={isLoadingQuestions}
        onClose={closeQuestionList}
        onDeleteQuestion={(questionId) => void handleDeleteQuestion(questionId)}
        onEditQuestion={(questionId) => void handleOpenQuestion(questionId)}
        onPageChange={setQuestionPage}
        onSearch={() => {
          setQuestionPage(1);
          if (selectedQuizId) void loadQuestions(selectedQuizId, 1);
        }}
        onSearchChange={setQuestionSearch}
        open={questionListOpen}
        questionPage={questionPage}
        questionSearch={questionSearch}
        questionTotalPages={questionTotalPages}
        questions={questions}
        title={questionMeta?.title ?? ""}
      />

      <QuestionEditModal
        isSubmitting={isSavingQuestion}
        onClose={() => setEditingQuestion(null)}
        onSubmit={async (values) => {
          if (!editingQuestion) return;
          setIsSavingQuestion(true);
          try {
            await updateQuestionDetail(editingQuestion.id, values);
            showSuccess("Đã cập nhật câu hỏi.");
            if (selectedQuizId) await loadQuestions(selectedQuizId, questionPage);
            await loadTeachingBank();
          } catch (err) {
            showError(err instanceof Error ? err.message : "Không thể lưu câu hỏi.");
            throw err;
          } finally {
            setIsSavingQuestion(false);
          }
        }}
        open={editingQuestion !== null}
        question={editingQuestion}
      />

      <QuizScheduleModal
        isSubmitting={isSavingSchedule}
        onClose={() => setScheduleQuiz(null)}
        onSubmit={handleSaveSchedule}
        open={scheduleQuiz !== null}
        quiz={scheduleQuiz}
        sectionId={selectedSectionId}
      />

      <QuizItemAnalysisModal
        onClose={() => setAnalysisQuiz(null)}
        open={analysisQuiz !== null}
        quizId={analysisQuiz?.id ?? null}
        quizTitle={analysisQuiz?.title}
      />

      <ToastStack onDismiss={dismiss} toasts={toasts} />
    </>
  );
}
