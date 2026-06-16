"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { useTheme } from "@/context/ThemeProvider";
import { THEME_OPTIONS, type ThemePreference } from "@/lib/theme";

interface ThemeToggleProps {
  variant?: "compact" | "segmented";
}

function getActiveIcon(preference: ThemePreference, resolvedTheme: "light" | "dark") {
  if (preference === "system") return "brightness_auto";
  return resolvedTheme === "dark" ? "dark_mode" : "light_mode";
}

export function ThemeToggle({ variant = "compact" }: ThemeToggleProps) {
  const { preference, resolvedTheme, setPreference } = useTheme();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  if (variant === "segmented") {
    return (
      <div
        className="inline-flex w-full max-w-md rounded-xl border border-outline-variant bg-surface-container-low p-xs"
        role="radiogroup"
        aria-label="Chế độ giao diện"
      >
        {THEME_OPTIONS.map((option) => {
          const active = preference === option.value;
          return (
            <Button
              key={option.value}
              aria-checked={active}
              className={`flex flex-1 items-center justify-center gap-xs rounded-lg px-md py-sm text-sm font-medium transition-colors ${
                active
                  ? "bg-primary text-on-primary shadow-sm"
                  : "text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
              }`}
              role="radio"
              type="button"
              onClick={() => setPreference(option.value)}
            >
              <span className="material-symbols-outlined text-[18px]">
                {option.icon}
              </span>
              {option.label}
            </Button>
          );
        })}
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative">
      <Button
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label="Chế độ giao diện"
        className="inline-flex items-center justify-center rounded-full p-sm text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-primary"
        type="button"
        onClick={() => setOpen((current) => !current)}
      >
        <span className="material-symbols-outlined text-[22px]">
          {getActiveIcon(preference, resolvedTheme)}
        </span>
      </Button>

      {open && (
        <div
          className="absolute right-0 top-full z-50 mt-sm min-w-[180px] overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest py-xs shadow-lg"
          role="listbox"
          aria-label="Chọn chế độ giao diện"
        >
          {THEME_OPTIONS.map((option) => {
            const active = preference === option.value;
            return (
              <Button
                key={option.value}
                aria-selected={active}
                className={`flex w-full items-center gap-sm px-md py-sm text-left text-sm transition-colors ${
                  active
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-on-surface hover:bg-surface-container-low"
                }`}
                role="option"
                type="button"
                onClick={() => {
                  setPreference(option.value);
                  setOpen(false);
                }}
              >
                <span className="material-symbols-outlined text-[20px]">
                  {option.icon}
                </span>
                {option.label}
                {active && (
                  <span className="material-symbols-outlined ml-auto text-[18px]">
                    check
                  </span>
                )}
              </Button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function ThemeSettingsSection() {
  const { preference, resolvedTheme } = useTheme();

  const description =
    preference === "system"
      ? `Đang theo hệ thống (${resolvedTheme === "dark" ? "Tối" : "Sáng"})`
      : preference === "dark"
        ? "Giao diện tối"
        : "Giao diện sáng";

  return (
    <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-lg">
      <h2 className="font-headline-sm text-headline-sm font-semibold text-on-surface mb-xs">
        Giao diện
      </h2>
      <p className="text-body-sm text-on-surface-variant mb-md">{description}</p>
      <ThemeToggle variant="segmented" />
    </div>
  );
}
