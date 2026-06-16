import { Suspense } from "react";
import { AdminPhienThiContent } from "@/components/pages/admin/AdminPhienThi";
import { PageWrapper } from "@/components/layouts/PageWrapper";

function AdminPhienThiFallback() {
  return (
    <div className="page-inner py-xl text-center text-on-surface-variant">
      Đang tải chi tiết phiên thi...
    </div>
  );
}

export default function Page() {
  return (
    <PageWrapper
      activeNav="/admin/bao-cao"
      layout="dashboard"
      role="admin"
    >
      <Suspense fallback={<AdminPhienThiFallback />}>
        <AdminPhienThiContent />
      </Suspense>
    </PageWrapper>
  );
}
