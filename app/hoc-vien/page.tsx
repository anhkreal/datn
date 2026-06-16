import { StudentDashboardContent } from "@/components/pages/student/StudentDashboard";
import { PageWrapper } from "@/components/layouts/PageWrapper";

export default function Page() {
  return (
    <PageWrapper
      activeNav="/hoc-vien"
      layout="dashboard"
      role="student"
    >
      <StudentDashboardContent />
    </PageWrapper>
  );
}
