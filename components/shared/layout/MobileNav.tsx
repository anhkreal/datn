"use client";



import Link from "next/link";

import type { Role } from "@/lib/navigation";

import { MOBILE_NAV_SHORT_LABELS, getNavForRole } from "@/lib/navigation";



interface MobileNavProps {

  role: Role;

  activeNav: string;

}



function mobileLabel(href: string, label: string): string {

  return MOBILE_NAV_SHORT_LABELS[href] ?? label.split(" ").slice(0, 2).join(" ");

}



export function MobileNav({ role, activeNav }: MobileNavProps) {

  const navItems = getNavForRole(role).slice(0, 5);



  return (

    <nav className="portal-mobile-nav safe-area-pb fixed bottom-0 left-0 right-0 z-50 border-t border-outline-variant bg-surface-container-lowest/95 backdrop-blur-md md:hidden">

      <div className="flex items-center justify-around px-sm py-xs">

        {navItems.map((item) => {

          const isActive = activeNav === item.href;

          return (

            <Link

              key={item.href}

              className={`flex min-w-[56px] flex-col items-center gap-[2px] rounded-lg px-sm py-xs transition-colors ${

                isActive

                  ? "text-primary"

                  : "text-on-surface-variant hover:text-primary"

              }`}

              href={item.href}

              title={item.label}

            >

              <span

                className="material-symbols-outlined text-[22px]"

                style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}

              >

                {item.icon}

              </span>

              <span className="text-center text-[10px] font-medium leading-tight">

                {mobileLabel(item.href, item.label)}

              </span>

            </Link>

          );

        })}

      </div>

    </nav>

  );

}

