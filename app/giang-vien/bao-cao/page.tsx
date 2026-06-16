import { LecturerBaoCaoContent } from "@/components/pages/lecturer/LecturerBaoCao";
import { PageWrapper } from "@/components/layouts/PageWrapper";

export default function Page() {
  return (
    <PageWrapper
      activeNav="/giang-vien/bao-cao"
      layout="dashboard"
      role="lecturer"
    >
      <LecturerBaoCaoContent />
    </PageWrapper>
  );
}
