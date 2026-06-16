import { Suspense } from "react";
import { LecturerTienDoSvContent } from "@/components/pages/lecturer/LecturerTienDoSv";
import { PageWrapper } from "@/components/layouts/PageWrapper";

export default function Page() {
  return (
    <PageWrapper
      activeNav="/giang-vien/tien-do"
      layout="dashboard"
      role="lecturer"
    >
      <Suspense fallback={<p className="p-lg text-on-surface-variant">Đang tải...</p>}>
        <LecturerTienDoSvContent />
      </Suspense>
    </PageWrapper>
  );
}
