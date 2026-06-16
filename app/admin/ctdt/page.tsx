import { AdminCtdtContent } from "@/components/pages/admin/AdminCtdt";
import { PageWrapper } from "@/components/layouts/PageWrapper";

export default function Page() {
  return (
    <PageWrapper
      activeNav="/admin/ctdt"
      layout="dashboard"
      role="admin"
    >
      <AdminCtdtContent />
    </PageWrapper>
  );
}
