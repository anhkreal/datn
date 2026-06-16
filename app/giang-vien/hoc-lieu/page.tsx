import { LecturerHocLieuContent } from "@/components/pages/lecturer/LecturerHocLieu";
import { PageWrapper } from "@/components/layouts/PageWrapper";

export default function Page() {
  return (
    <PageWrapper
      activeNav="/giang-vien/hoc-lieu"
      layout="dashboard"
      role="lecturer"
    >
      <LecturerHocLieuContent />
    </PageWrapper>
  );
}
