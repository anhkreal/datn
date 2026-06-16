"use client";

import { useCallback, useRef, useState } from "react";

export interface ConfirmOptions {
  title?: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "default";
}

export interface ConfirmDialogState extends ConfirmOptions {
  open: boolean;
}

const CLOSED_STATE: ConfirmDialogState = {
  open: false,
  message: "",
};

export function useConfirmDialog() {
  const [state, setState] = useState<ConfirmDialogState>(CLOSED_STATE);
  const resolverRef = useRef<((value: boolean) => void) | null>(null);

  const confirm = useCallback((options: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      resolverRef.current = resolve;
      setState({
        open: true,
        title: options.title ?? "Xác nhận",
        message: options.message,
        confirmLabel: options.confirmLabel ?? "Xóa",
        cancelLabel: options.cancelLabel ?? "Hủy",
        variant: options.variant ?? "danger",
      });
    });
  }, []);

  const handleCancel = useCallback(() => {
    resolverRef.current?.(false);
    resolverRef.current = null;
    setState(CLOSED_STATE);
  }, []);

  const handleConfirm = useCallback(() => {
    resolverRef.current?.(true);
    resolverRef.current = null;
    setState(CLOSED_STATE);
  }, []);

  return {
    confirm,
    dialogProps: {
      ...state,
      onCancel: handleCancel,
      onConfirm: handleConfirm,
    },
  };
}
