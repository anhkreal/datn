"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/Button";
import type { ConfirmDialogState } from "@/hooks/useConfirmDialog";

interface ConfirmDialogProps extends ConfirmDialogState {
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDialog({
  open,
  title = "Xác nhận",
  message,
  confirmLabel = "Xóa",
  cancelLabel = "Hủy",
  variant = "danger",
  onCancel,
  onConfirm,
}: ConfirmDialogProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!open || !mounted) return null;

  const confirmButtonClass =
    variant === "danger"
      ? "bg-error text-on-error hover:brightness-110"
      : "bg-primary text-on-primary hover:brightness-110";

  return createPortal(
    <div className="fixed inset-0 z-[250] flex items-center justify-center p-md sm:p-lg">
      <button
        aria-label="Đóng"
        className="absolute inset-0 z-0 bg-black/40"
        onClick={onCancel}
        type="button"
      />
      <div
        className="relative z-10 w-[min(480px,calc(100vw-2rem))] bg-surface-container-lowest rounded-xl shadow-xl border border-outline-variant p-xl"
        onMouseDown={(event) => event.stopPropagation()}
        role="alertdialog"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-message"
      >
        <div className="flex items-start gap-md mb-md">
          <span
            className={`material-symbols-outlined text-[28px] shrink-0 ${
              variant === "danger" ? "text-error" : "text-primary"
            }`}
          >
            {variant === "danger" ? "warning" : "help"}
          </span>
          <div>
            <h3
              className="font-headline-md text-headline-md text-on-surface mb-xs"
              id="confirm-dialog-title"
            >
              {title}
            </h3>
            <p
              className="text-body-sm text-on-surface-variant whitespace-pre-wrap"
              id="confirm-dialog-message"
            >
              {message}
            </p>
          </div>
        </div>

        <div className="flex justify-end gap-sm pt-md border-t border-outline-variant">
          <Button
            className="px-lg py-sm rounded-lg border border-outline-variant hover:bg-surface-container-high"
            onClick={onCancel}
            type="button"
          >
            {cancelLabel}
          </Button>
          <Button
            className={`px-lg py-sm rounded-lg font-bold active:scale-95 transition-all ${confirmButtonClass}`}
            onClick={onConfirm}
            type="button"
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
