"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

export function PageInteractionHandler() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const handleNavigate = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      const el = target.closest("[data-route]") as HTMLElement | null;
      if (!el) return;

      if (el.closest('[data-action="open-modal"]')) return;
      if (el.closest('[data-action="close-modal"]')) return;
      if (el.closest('[data-action="confirm-modal"]')) return;

      const route = el.getAttribute("data-route");
      if (!route || route === pathname) return;

      const tag = el.tagName.toLowerCase();
      if (tag === "button" || tag === "a") {
        event.preventDefault();
        router.push(route);
      }
    };

    document.addEventListener("click", handleNavigate);
    return () => document.removeEventListener("click", handleNavigate);
  }, [router, pathname]);

  // Chuẩn bị kiểm tra: bật nút BẮT ĐẦU khi tick cam kết
  useEffect(() => {
    const checkbox = document.getElementById(
      "agree-terms"
    ) as HTMLInputElement | null;
    const startBtn = document.getElementById(
      "start-quiz-btn"
    ) as HTMLButtonElement | null;

    if (!checkbox || !startBtn) return;

    const syncStartButton = () => {
      if (checkbox.checked) {
        startBtn.disabled = false;
        startBtn.removeAttribute("disabled");
        startBtn.classList.remove("opacity-50", "cursor-not-allowed");
        startBtn.setAttribute("data-route", "/hoc-vien/phong-thi");
      } else {
        startBtn.disabled = true;
        startBtn.setAttribute("disabled", "");
        startBtn.classList.add("opacity-50", "cursor-not-allowed");
        startBtn.removeAttribute("data-route");
      }
    };

    syncStartButton();
    checkbox.addEventListener("change", syncStartButton);
    return () => checkbox.removeEventListener("change", syncStartButton);
  }, [pathname]);

  return null;
}
