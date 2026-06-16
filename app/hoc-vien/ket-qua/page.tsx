import { StudentKetQuaContent } from "@/components/pages/student/StudentKetQua";
import { PageWrapper } from "@/components/layouts/PageWrapper";

export default function Page() {
  return (
    <PageWrapper
      activeNav="/hoc-vien/ket-qua"
      layout="dashboard"
      role="student"
    >
      <StudentKetQuaContent />
    </PageWrapper>
  );
}
