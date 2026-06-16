import { AdminHocPhanContent } from "@/components/pages/admin/AdminHocPhan";
import { PageWrapper } from "@/components/layouts/PageWrapper";

export default function Page() {
  return (
    <PageWrapper
      activeNav="/admin/hoc-phan"
      layout="dashboard"
      role="admin"
    >
      <AdminHocPhanContent />
    </PageWrapper>
  );
}
