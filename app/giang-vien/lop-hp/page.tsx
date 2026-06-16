import { LecturerLopHpContent } from "@/components/pages/lecturer/LecturerLopHp";
import { PageWrapper } from "@/components/layouts/PageWrapper";

export default function Page() {
  return (
    <PageWrapper
      activeNav="/giang-vien/lop-hp"
      layout="dashboard"
      role="lecturer"
    >
      <LecturerLopHpContent />
    </PageWrapper>
  );
}
