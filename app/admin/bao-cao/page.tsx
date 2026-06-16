import { AdminBaoCaoContent } from "@/components/pages/admin/AdminBaoCao";
import { PageWrapper } from "@/components/layouts/PageWrapper";

export default function Page() {
  return (
    <PageWrapper
      activeNav="/admin/bao-cao"
      layout="dashboard"
      role="admin"
    >
      <AdminBaoCaoContent />
    </PageWrapper>
  );
}
