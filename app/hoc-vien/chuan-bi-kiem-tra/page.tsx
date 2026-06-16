import { Suspense } from "react";
import { StudentChuanBiKiemTraContent } from "@/components/pages/student/StudentChuanBiKiemTra";
import { PageWrapper } from "@/components/layouts/PageWrapper";

export default function Page() {
  return (
    <PageWrapper
      activeNav="/hoc-vien/chuan-bi-kiem-tra"
      layout="dashboard"
      role="student"
    >
      <Suspense fallback={<p className="p-lg text-on-surface-variant">Đang tải...</p>}>
        <StudentChuanBiKiemTraContent />
      </Suspense>
    </PageWrapper>
  );
}
