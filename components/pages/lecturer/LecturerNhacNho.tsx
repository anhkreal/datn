"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Button } from "@/components/ui/Button";

export function LecturerNhacNhoContent() {
  const router = useRouter();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      router.replace("/giang-vien/lop-hp");
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [router]);

  return (
    <div className="page-inner">
      <div className="mx-auto max-w-xl rounded-xl border border-outline-variant bg-surface-container-lowest px-lg py-xl text-center">
        <span className="material-symbols-outlined mb-sm text-[40px] text-primary">
          campaign
        </span>
        <h2 className="font-headline-md text-headline-md text-on-surface">
          Nhắc nhở cả lớp
        </h2>
        <p className="mt-sm font-body-md text-body-md text-on-surface-variant">
          Gửi nhắc nhở trong trang{" "}
          <strong>Chi tiết lớp học phần</strong>, chọn &quot;Nhắc nhở cả lớp&quot;.
        </p>
        <Button
          className="mt-lg rounded-lg bg-primary px-lg py-sm font-label-md text-label-md text-on-primary"
          onClick={() => router.push("/giang-vien/lop-hp")}
          type="button"
        >
          Đến danh sách lớp học phần
        </Button>
        <p className="mt-md text-body-sm text-on-surface-variant">
          Tự chuyển hướng sau vài giây...
        </p>
      </div>
    </div>
  );
}
