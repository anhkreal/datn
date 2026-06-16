"use client";

import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/context/AuthProvider";
import { APP_NAME } from "@/lib/brand";
import {
  getNavForRole,
  getSettingsRoute,
  ROLE_CONFIG,
  type NavItem,
  type Role,
} from "@/lib/navigation";

interface SideBarProps {
  role: Role;
  activeNav: string;
}

function NavLink({ item, isActive }: { item: NavItem; isActive: boolean }) {
  return (
    <Link
      className={`flex items-center gap-md px-md py-sm rounded-xl transition-all duration-200 ${
        isActive
          ? "bg-primary text-on-primary font-semibold shadow-sm"
          : "text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
      }`}
      href={item.href}
    >
      <span
        className="material-symbols-outlined text-[20px]"
        style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
      >
        {item.icon}
      </span>
      <span className="font-label-md text-label-md">{item.label}</span>
    </Link>
  );
}

export function SideBar({ role, activeNav }: SideBarProps) {
  const { logout } = useAuth();
  const config = ROLE_CONFIG[role];
  const navItems = getNavForRole(role);
  const settingsRoute = getSettingsRoute(role);
  const isSettingsActive = activeNav === settingsRoute;

  return (
    <aside className="portal-sidebar fixed left-0 top-16 bottom-0 z-40 hidden w-64 flex-col border-r border-outline-variant bg-surface-container-lowest md:flex">
      <div className="border-b border-outline-variant p-md">
        <div className="flex items-center gap-sm px-xs py-sm">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shrink-0 shadow-sm">
            <span
              className="material-symbols-outlined text-on-primary text-[22px]"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              school
            </span>
          </div>
          <div className="min-w-0">
            <p className="font-headline-sm text-headline-sm font-bold text-primary truncate">
              {APP_NAME}
            </p>
            <p className="font-label-md text-label-md text-on-surface-variant truncate">
              {config.portalLabel}
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto custom-scrollbar p-md flex flex-col gap-xs">
        {navItems.map((item) => (
          <NavLink
            key={item.href}
            isActive={activeNav === item.href}
            item={item}
          />
        ))}
      </nav>

      <div className="p-md border-t border-outline-variant flex flex-col gap-xs">
        <Link
          className={`flex items-center gap-md px-md py-sm rounded-xl transition-all duration-200 ${
            isSettingsActive
              ? "bg-primary text-on-primary font-semibold shadow-sm"
              : "text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
          }`}
          href={settingsRoute}
        >
          <span className="material-symbols-outlined text-[20px]">settings</span>
          <span className="font-label-md text-label-md">Cài đặt</span>
        </Link>
        <Button
          className="flex items-center gap-md px-md py-sm text-error hover:bg-error-container rounded-xl transition-all w-full text-left"
          onClick={() => {
            void logout();
          }}
          type="button"
        >
          <span className="material-symbols-outlined text-[20px]">logout</span>
          <span className="font-label-md text-label-md">Đăng xuất</span>
        </Button>
      </div>
    </aside>
  );
}
