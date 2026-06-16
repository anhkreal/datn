"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Button } from "@/components/ui/Button";

export function StudentCanhBaoPhongThiContent() {
  const router = useRouter();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      router.replace("/hoc-vien/phong-thi");
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [router]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-gutter">
      <div className="max-w-lg rounded-xl border border-error/30 bg-surface-container-lowest px-lg py-xl text-center">
        <span className="material-symbols-outlined mb-sm text-[40px] text-error">
          warning
        </span>
        <h2 className="font-headline-md text-headline-md text-on-surface">
          Cảnh báo vi phạm quy chế thi
        </h2>
        <p className="mt-sm font-body-md text-body-md text-on-surface-variant">
          Cảnh báo vi phạm hiển thị trực tiếp trong phòng thi khi bạn làm bài.
          Nếu bạn đang trong phiên thi, quay lại phòng thi để tiếp tục.
        </p>
        <Button
          className="mt-lg rounded-lg bg-primary px-lg py-sm font-label-md text-label-md text-on-primary"
          onClick={() => router.push("/hoc-vien/phong-thi")}
          type="button"
        >
          Quay lại phòng thi
        </Button>
        <p className="mt-md text-body-sm text-on-surface-variant">
          Tự chuyển hướng sau vài giây...
        </p>
      </div>
    </div>
  );
}
