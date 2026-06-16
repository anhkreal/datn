import { LecturerHocLieuDetailContent } from "@/components/pages/lecturer/LecturerHocLieuDetail";
import { PageWrapper } from "@/components/layouts/PageWrapper";

export default function Page() {
  return (
    <PageWrapper
      activeNav="/giang-vien/hoc-lieu"
      layout="dashboard"
      role="lecturer"
    >
      <LecturerHocLieuDetailContent />
    </PageWrapper>
  );
}
