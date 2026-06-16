import { StudentLichThiContent } from "@/components/pages/student/StudentLichThi";
import { PageWrapper } from "@/components/layouts/PageWrapper";

export default function Page() {
  return (
    <PageWrapper
      activeNav="/hoc-vien/lich-thi"
      layout="dashboard"
      role="student"
    >
      <StudentLichThiContent />
    </PageWrapper>
  );
}
