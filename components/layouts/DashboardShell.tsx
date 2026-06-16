"use client";

import type { ReactNode } from "react";
import { MobileNav } from "@/components/shared/layout/MobileNav";
import { SideBar } from "@/components/shared/layout/SideBar";
import { TopBar } from "@/components/shared/layout/TopBar";
import type { Role } from "@/lib/navigation";

interface DashboardShellProps {
  role: Role;
  activeNav?: string;
  children: ReactNode;
}

export function DashboardShell({
  role,
  activeNav = "",
  children,
}: DashboardShellProps) {
  return (
    <div className="portal-layout min-h-screen bg-surface text-on-surface font-body-md">
      <TopBar role={role} variant="portal" />
      <SideBar activeNav={activeNav} role={role} />
      <main className="portal-main md:ml-64 mt-16 px-md py-lg md:px-xl md:py-xl min-h-[calc(100vh-4rem)] pb-24 md:pb-xl">
        <div className="max-w-container-max mx-auto">{children}</div>
      </main>
      <MobileNav activeNav={activeNav} role={role} />
    </div>
  );
}
