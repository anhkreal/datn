"use client";

import type { ReactNode } from "react";
import { TopBar } from "@/components/shared/layout/TopBar";

interface LearningShellProps {
  children: ReactNode;
}

export function LearningShell({ children }: LearningShellProps) {
  return (
    <div className="portal-layout learning-layout min-h-screen bg-surface text-on-surface font-body-md flex flex-col">
      <TopBar
        role="student"
        subtitle="Sinh viên"
        variant="learning"
      />
      <div className="flex-1 mt-16 overflow-hidden">{children}</div>
    </div>
  );
}
