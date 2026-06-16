import { AdminDashboardContent } from "@/components/pages/admin/AdminDashboard";
import { PageWrapper } from "@/components/layouts/PageWrapper";

export default function Page() {
  return (
    <PageWrapper
      activeNav="/admin"
      layout="dashboard"
      role="admin"
    >
      <AdminDashboardContent />
    </PageWrapper>
  );
}
