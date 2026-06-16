"use client";

import { ModalOverlay, type ModalOverlayProps } from "@/components/ui/ModalOverlay";

type ExamModalOverlayProps = Omit<ModalOverlayProps, "maxWidth" | "maxHeight"> & {
  maxWidth?: number;
  maxHeight?: number;
};

export function ExamModalOverlay({
  maxWidth = 560,
  maxHeight = 720,
  ...props
}: ExamModalOverlayProps) {
  return <ModalOverlay maxWidth={maxWidth} maxHeight={maxHeight} {...props} />;
}
