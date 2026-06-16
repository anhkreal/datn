"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { ToastItem } from "@/hooks/useToast";

interface ToastStackProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

function toastClassName(variant: ToastItem["variant"]): string {
  if (variant === "error") {
    return "border-error/30 bg-error-container text-on-error-container";
  }
  return "border-tertiary/30 bg-tertiary-container text-on-tertiary-container";
}

function toastIcon(variant: ToastItem["variant"]): string {
  return variant === "error" ? "error" : "check_circle";
}

export function ToastStack({ toasts, onDismiss }: ToastStackProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || toasts.length === 0) return null;

  return createPortal(
    <div
      aria-live="polite"
      className="fixed top-20 right-md z-[300] flex w-[min(420px,calc(100vw-2rem))] flex-col gap-sm pointer-events-none"
    >
      {toasts.map((toast) => (
        <div
          className={`pointer-events-auto flex items-start gap-sm rounded-xl border px-md py-sm shadow-lg animate-in fade-in slide-in-from-top-2 ${toastClassName(toast.variant)}`}
          key={toast.id}
          role="status"
        >
          <span className="material-symbols-outlined text-[20px] shrink-0 mt-[1px]">
            {toastIcon(toast.variant)}
          </span>
          <p className="flex-1 text-body-sm whitespace-pre-wrap">{toast.message}</p>
          <button
            aria-label="Đóng thông báo"
            className="shrink-0 rounded p-xs hover:bg-black/10 transition-colors"
            onClick={() => onDismiss(toast.id)}
            type="button"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>
      ))}
    </div>,
    document.body,
  );
}
