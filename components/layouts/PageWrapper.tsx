import type { ReactNode } from "react";
import type { LayoutType, Role } from "@/lib/navigation";
import { PageInteractionHandler } from "@/components/shared/PageInteractionHandler";
import { DashboardShell } from "./DashboardShell";
import { ExamShell } from "./ExamShell";
import { LearningShell } from "./LearningShell";

interface PageWrapperProps {
  role: Role;
  layout: LayoutType;
  activeNav: string;
  children: ReactNode;
}

export function PageWrapper({
  role,
  layout,
  activeNav,
  children,
}: PageWrapperProps) {
  if (layout === "learning") {
    return (
      <LearningShell>
        <PageInteractionHandler />
        {children}
      </LearningShell>
    );
  }

  if (layout === "exam") {
    return (
      <ExamShell>
        <PageInteractionHandler />
        {children}
      </ExamShell>
    );
  }

  return (
    <DashboardShell activeNav={activeNav} role={role}>
      <PageInteractionHandler />
      {children}
    </DashboardShell>
  );
}
