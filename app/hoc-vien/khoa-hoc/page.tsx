import { StudentKhoaHocContent } from "@/components/pages/student/StudentKhoaHoc";
import { PageWrapper } from "@/components/layouts/PageWrapper";

export default function Page() {
  return (
    <PageWrapper
      activeNav="/hoc-vien/khoa-hoc"
      layout="dashboard"
      role="student"
    >
      <StudentKhoaHocContent />
    </PageWrapper>
  );
}
