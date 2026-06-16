"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

export function usePageModal(defaultOpen = false) {
  const router = useRouter();
  const [showModal, setShowModal] = useState(defaultOpen);

  const closeModal = useCallback(() => setShowModal(false), []);
  const openModal = useCallback(() => setShowModal(true), []);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement;

      const openEl = target.closest('[data-action="open-modal"]');
      if (openEl) {
        event.preventDefault();
        setShowModal(true);
        return;
      }

      const closeEl = target.closest('[data-action="close-modal"]');
      if (closeEl) {
        event.preventDefault();
        setShowModal(false);
        return;
      }

      const confirmEl = target.closest('[data-action="confirm-modal"]');
      if (confirmEl) {
        event.preventDefault();
        setShowModal(false);
        const route = confirmEl.getAttribute("data-route");
        if (route) {
          router.push(route);
        }
      }
    };

    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, [router]);

  return { showModal, setShowModal, openModal, closeModal };
}
