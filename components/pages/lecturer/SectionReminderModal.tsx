"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/Button";

interface SectionReminderModalProps {
  open: boolean;
  sectionLabel: string | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (message: string) => Promise<void>;
}

const MAX_LENGTH = 1000;

export function SectionReminderModal({
  open,
  sectionLabel,
  isSubmitting,
  onClose,
  onSubmit,
}: SectionReminderModalProps) {
  const [mounted, setMounted] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) {
      setMessage("");
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  if (!mounted || !open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[220] flex items-center justify-center p-md sm:p-lg">
      <button
        aria-label="Đóng"
        className="absolute inset-0 z-0 bg-black/55 backdrop-blur-[2px]"
        onClick={onClose}
        type="button"
      />
      <div
        className="relative z-10 box-border w-[min(600px,calc(100vw-2rem))] overflow-hidden rounded-xl border border-outline-variant/40 bg-surface-container-lowest shadow-2xl"
        onMouseDown={(event) => event.stopPropagation()}
        role="dialog"
        aria-labelledby="section-reminder-title"
        aria-modal="true"
      >
        <div className="flex items-center justify-between border-b border-outline-variant bg-surface-container-low px-lg py-md">
          <div>
            <h3 id="section-reminder-title" className="font-headline-sm text-headline-sm text-primary">
              Gửi lời nhắc cho cả lớp
            </h3>
            {sectionLabel && (
              <p className="mt-xs text-sm text-on-surface-variant">{sectionLabel}</p>
            )}
          </div>
          <button
            type="button"
            className="rounded-full p-sm text-on-surface-variant hover:bg-surface-container-high"
            onClick={onClose}
            aria-label="Đóng"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="space-y-md p-lg">
          <label className="block" htmlFor="reminder-message">
            <span className="mb-xs block font-label-md text-label-md text-on-surface">
              Nội dung thông báo
            </span>
            <textarea
              id="reminder-message"
              className="box-border min-h-[180px] w-full resize-y rounded-lg border border-outline-variant bg-surface-container-low p-md text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20"
              maxLength={MAX_LENGTH}
              placeholder="Ví dụ: Các em nhớ hoàn thành bài Quiz 2 trước 23:59 tối nay nhé..."
              rows={8}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
            />
          </label>
          <div className="flex items-center justify-between text-body-sm text-on-surface-variant">
            <span>Sinh viên sẽ nhận thông báo trong portal học tập.</span>
            <span className="font-medium">
              {message.length} / {MAX_LENGTH}
            </span>
          </div>
        </div>

        <div className="flex justify-end gap-md border-t border-outline-variant bg-surface-container-low px-lg py-md">
          <Button
            type="button"
            className="rounded-lg px-lg py-sm text-on-surface-variant hover:bg-surface-container-high"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Hủy
          </Button>
          <Button
            type="button"
            className="flex items-center gap-sm rounded-lg bg-primary px-xl py-sm font-semibold text-on-primary hover:bg-primary/90 disabled:opacity-50"
            disabled={!message.trim() || isSubmitting}
            onClick={() => void onSubmit(message.trim())}
          >
            <span className="material-symbols-outlined text-[20px]">send</span>
            {isSubmitting ? "Đang gửi..." : "Gửi thông báo"}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
