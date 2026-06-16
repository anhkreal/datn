import { AdminTaiKhoanContent } from "@/components/pages/admin/AdminTaiKhoan";
import { PageWrapper } from "@/components/layouts/PageWrapper";

export default function Page() {
  return (
    <PageWrapper
      activeNav="/admin/tai-khoan"
      layout="dashboard"
      role="admin"
    >
      <AdminTaiKhoanContent />
    </PageWrapper>
  );
}
