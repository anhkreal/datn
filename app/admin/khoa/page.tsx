import { AdminKhoaContent } from "@/components/pages/admin/AdminKhoa";
import { PageWrapper } from "@/components/layouts/PageWrapper";

export default function Page() {
  return (
    <PageWrapper activeNav="/admin/khoa" layout="dashboard" role="admin">
      <AdminKhoaContent />
    </PageWrapper>
  );
}
