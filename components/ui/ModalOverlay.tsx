"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";

export interface ModalOverlayProps {
  children: ReactNode;
  /** Max panel width in px. Clamped to viewport minus 2rem. */
  maxWidth?: number;
  /** Max panel height in px. Clamped to 90vh. */
  maxHeight?: number;
  panelClassName?: string;
  zIndexClass?: string;
  onBackdropClick?: () => void;
  role?: "dialog" | "alertdialog";
  ariaLabelledBy?: string;
  ariaDescribedBy?: string;
  /** Default true — adds p-xl on panel. Set false for custom internal padding. */
  padded?: boolean;
}

export function ModalOverlay({
  children,
  maxWidth = 560,
  maxHeight = 720,
  panelClassName = "",
  zIndexClass = "z-[200]",
  onBackdropClick,
  role = "dialog",
  ariaLabelledBy,
  ariaDescribedBy,
  padded = true,
}: ModalOverlayProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  if (!mounted) return null;

  const panelStyle: CSSProperties = {
    width: `min(${maxWidth}px, calc(100vw - 2rem))`,
    maxHeight: `min(90vh, ${maxHeight}px)`,
  };

  return createPortal(
    <div
      className={`fixed inset-0 ${zIndexClass} flex items-center justify-center p-md sm:p-lg`}
    >
      {onBackdropClick ? (
        <button
          aria-label="Đóng"
          className="absolute inset-0 z-0 bg-black/55 backdrop-blur-[2px]"
          onClick={onBackdropClick}
          type="button"
        />
      ) : (
        <div className="absolute inset-0 z-0 bg-black/55 backdrop-blur-[2px]" aria-hidden />
      )}
      <div
        className={`relative z-10 box-border overflow-y-auto rounded-xl border border-outline-variant/40 bg-surface-container-lowest shadow-2xl ${padded ? "p-xl" : ""} ${panelClassName}`}
        style={panelStyle}
        onMouseDown={(event) => event.stopPropagation()}
        role={role}
        aria-labelledby={ariaLabelledBy}
        aria-describedby={ariaDescribedBy}
        aria-modal="true"
      >
        {children}
      </div>
    </div>,
    document.body,
  );
}
