"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { QuestionBankQuestionSummary } from "@/lib/api/lecturerQuestionBank.types";
import { EMPTY_LIST } from "@/lib/uiCopy";

interface QuestionListModalProps {
  open: boolean;
  title: string;
  bankCount: number;
  examCount: number;
  questions: QuestionBankQuestionSummary[];
  questionPage: number;
  questionTotalPages: number;
  questionSearch: string;
  isLoading: boolean;
  onClose: () => void;
  onSearchChange: (value: string) => void;
  onSearch: () => void;
  onPageChange: (page: number) => void;
  onEditQuestion: (questionId: number) => void;
  onDeleteQuestion: (questionId: number) => void;
}

export function QuestionListModal({
  open,
  title,
  bankCount,
  examCount,
  questions,
  questionPage,
  questionTotalPages,
  questionSearch,
  isLoading,
  onClose,
  onSearchChange,
  onSearch,
  onPageChange,
  onEditQuestion,
  onDeleteQuestion,
}: QuestionListModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!open || !mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-md sm:p-lg">
      <button aria-label="Đóng" className="absolute inset-0 bg-black/40" onClick={onClose} type="button" />
      <div className="relative w-[min(960px,calc(100vw-2rem))] max-h-[min(88vh,900px)] bg-surface-container-lowest rounded-xl shadow-xl border border-outline-variant overflow-hidden flex flex-col">
        <div className="px-lg py-md border-b border-outline-variant bg-surface-container-low flex items-start justify-between gap-md shrink-0">
          <div className="min-w-0">
            <h3 className="font-headline-md text-headline-md text-primary">Danh sách câu hỏi</h3>
            <p className="text-body-sm text-on-surface font-semibold mt-xs truncate">{title}</p>
            <p className="text-body-sm text-on-surface-variant mt-xs">
              Ngân hàng {bankCount} câu • Kiểm tra {examCount} câu
            </p>
          </div>
          <button
            className="p-1 rounded-full hover:bg-surface-container-high transition-colors shrink-0"
            onClick={onClose}
            type="button"
          >
            <span className="material-symbols-outlined text-on-surface-variant">close</span>
          </button>
        </div>

        <div className="p-lg border-b border-outline-variant shrink-0">
          <div className="flex gap-sm">
            <Input
              className="flex-1 px-md py-sm border border-outline-variant rounded-lg text-body-sm"
              onChange={(event) => onSearchChange(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") onSearch();
              }}
              placeholder="Tìm theo nội dung câu hỏi..."
              value={questionSearch}
            />
            <Button
              className="px-lg py-sm rounded-lg border border-outline-variant text-body-sm"
              onClick={onSearch}
              type="button"
            >
              Tìm
            </Button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-lg">
          {isLoading ? (
            <p className="text-on-surface-variant text-center py-xl">Đang tải câu hỏi...</p>
          ) : questions.length === 0 ? (
            <p className="text-body-sm text-on-surface-variant italic text-center py-xl">
              {EMPTY_LIST.question}
            </p>
          ) : (
            <ul className="space-y-sm">
              {questions.map((question, index) => (
                <li
                  className="p-md rounded-xl border border-outline-variant/50 bg-surface-container-low flex items-start justify-between gap-md"
                  key={question.id}
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-body-sm font-semibold text-on-surface">
                      Câu {(questionPage - 1) * 10 + index + 1}
                      {" · "}
                      {question.question_type_label}
                      {" · "}
                      {question.difficulty_label} · {question.points} đ
                      {!question.is_active ? (
                        <span className="ml-sm text-on-surface-variant font-normal">(ẩn)</span>
                      ) : null}
                    </p>
                    <p className="text-body-md text-on-surface mt-sm leading-relaxed">{question.text}</p>
                    <p className="text-body-sm text-on-surface-variant mt-sm">
                      Đáp án đúng: {question.correct_labels.join(", ") || "—"}
                    </p>
                  </div>
                  <div className="flex items-center gap-xs shrink-0">
                    <button
                      className="p-2 hover:bg-surface-container rounded-full text-primary"
                      onClick={() => onEditQuestion(question.id)}
                      title="Sửa câu hỏi"
                      type="button"
                    >
                      <span className="material-symbols-outlined">edit_note</span>
                    </button>
                    <button
                      className="p-2 hover:bg-error-container/20 rounded-full text-error"
                      onClick={() => onDeleteQuestion(question.id)}
                      title="Xóa câu hỏi"
                      type="button"
                    >
                      <span className="material-symbols-outlined">delete</span>
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {questionTotalPages > 1 ? (
          <div className="px-lg py-md border-t border-outline-variant bg-surface-container-low flex items-center justify-between shrink-0">
            <Button
              className="px-md py-sm rounded-lg border border-outline-variant text-body-sm disabled:opacity-50"
              disabled={questionPage <= 1}
              onClick={() => onPageChange(Math.max(questionPage - 1, 1))}
              type="button"
            >
              Trang trước
            </Button>
            <span className="text-body-sm text-on-surface-variant">
              Trang {questionPage}/{questionTotalPages}
            </span>
            <Button
              className="px-md py-sm rounded-lg border border-outline-variant text-body-sm disabled:opacity-50"
              disabled={questionPage >= questionTotalPages}
              onClick={() => onPageChange(questionPage + 1)}
              type="button"
            >
              Trang sau
            </Button>
          </div>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}
