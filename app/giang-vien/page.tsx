import { LecturerDashboardContent } from "@/components/pages/lecturer/LecturerDashboard";
import { PageWrapper } from "@/components/layouts/PageWrapper";

export default function Page() {
  return (
    <PageWrapper
      activeNav="/giang-vien"
      layout="dashboard"
      role="lecturer"
    >
      <LecturerDashboardContent />
    </PageWrapper>
  );
}
