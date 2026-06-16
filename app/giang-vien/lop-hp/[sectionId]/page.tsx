import { LecturerLopHpDetailContent } from "@/components/pages/lecturer/LecturerLopHpDetail";
import { PageWrapper } from "@/components/layouts/PageWrapper";

export default function Page() {
  return (
    <PageWrapper
      activeNav="/giang-vien/lop-hp"
      layout="dashboard"
      role="lecturer"
    >
      <LecturerLopHpDetailContent />
    </PageWrapper>
  );
}
