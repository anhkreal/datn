import { StudentCanhBaoPhongThiContent } from "@/components/pages/student/StudentCanhBaoPhongThi";
import { PageWrapper } from "@/components/layouts/PageWrapper";

export default function Page() {
  return (
    <PageWrapper
      activeNav="/hoc-vien/chuan-bi-kiem-tra"
      layout="exam"
      role="student"
    >
      <StudentCanhBaoPhongThiContent />
    </PageWrapper>
  );
}
