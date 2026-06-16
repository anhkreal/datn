"use client";

import { ModalOverlay } from "@/components/ui/ModalOverlay";
import { Button } from "@/components/ui/Button";

interface NotificationDetailModalProps {
  typeLabel: string;
  title: string;
  body: string;
  meta: string;
  actionLabel?: string;
  onClose: () => void;
  onAction?: () => void;
}

export function NotificationDetailModal({
  typeLabel,
  title,
  body,
  meta,
  actionLabel,
  onClose,
  onAction,
}: NotificationDetailModalProps) {
  return (
    <ModalOverlay maxWidth={512} onBackdropClick={onClose} padded>
      <div className="flex items-start justify-between gap-md">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">{typeLabel}</p>
          <h3 className="font-headline-sm text-primary">{title}</h3>
        </div>
        <button
          aria-label="Đóng"
          className="rounded-full p-xs text-on-surface-variant hover:bg-surface-container-high"
          onClick={onClose}
          type="button"
        >
          <span className="material-symbols-outlined">close</span>
        </button>
      </div>
      <p className="mt-md whitespace-pre-wrap text-body-sm text-on-surface">{body}</p>
      <p className="mt-sm text-xs text-on-surface-variant">{meta}</p>
      <div className="mt-lg flex justify-end gap-sm">
        <Button
          className="rounded-lg px-md py-sm text-on-surface-variant hover:bg-surface-container-high"
          type="button"
          onClick={onClose}
        >
          Đóng
        </Button>
        {actionLabel && onAction && (
          <Button
            className="rounded-lg bg-primary px-md py-sm font-semibold text-on-primary hover:bg-primary-container"
            type="button"
            onClick={onAction}
          >
            {actionLabel}
          </Button>
        )}
      </div>
    </ModalOverlay>
  );
}
