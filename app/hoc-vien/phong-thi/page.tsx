import { Suspense } from "react";
import { StudentPhongThiContent } from "@/components/pages/student/StudentPhongThi";
import { PageWrapper } from "@/components/layouts/PageWrapper";

export default function Page() {
  return (
    <PageWrapper
      activeNav="/hoc-vien/chuan-bi-kiem-tra"
      layout="exam"
      role="student"
    >
      <Suspense fallback={<p className="p-lg text-on-surface-variant">Đang tải phòng thi...</p>}>
        <StudentPhongThiContent />
      </Suspense>
    </PageWrapper>
  );
}
