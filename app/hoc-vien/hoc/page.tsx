import { Suspense } from "react";
import { StudentHocContent } from "@/components/pages/student/StudentHoc";
import { PageWrapper } from "@/components/layouts/PageWrapper";

export default function Page() {
  return (
    <PageWrapper
      activeNav="/hoc-vien/khoa-hoc"
      layout="learning"
      role="student"
    >
      <Suspense fallback={<p className="p-lg text-on-surface-variant">Đang tải...</p>}>
        <StudentHocContent />
      </Suspense>
    </PageWrapper>
  );
}
