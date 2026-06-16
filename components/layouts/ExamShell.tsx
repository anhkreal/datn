"use client";

import type { ReactNode } from "react";
import { TopBar } from "@/components/shared/layout/TopBar";
import { ExamRoomProvider } from "@/lib/examRoomContext";

interface ExamShellProps {
  children: ReactNode;
  subtitle?: string;
}

export function ExamShell({ children, subtitle }: ExamShellProps) {
  return (
    <ExamRoomProvider>
      <div className="portal-layout exam-layout min-h-screen bg-surface text-on-surface font-body-md">
        <TopBar role="student" subtitle={subtitle} variant="exam" />
        <div className="mt-16">{children}</div>
      </div>
    </ExamRoomProvider>
  );
}
