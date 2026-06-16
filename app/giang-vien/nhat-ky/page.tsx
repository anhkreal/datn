import { LecturerNhatKyContent } from "@/components/pages/lecturer/LecturerNhatKy";
import { PageWrapper } from "@/components/layouts/PageWrapper";

export default function Page() {
  return (
    <PageWrapper
      activeNav="/giang-vien/nhat-ky"
      layout="dashboard"
      role="lecturer"
    >
      <LecturerNhatKyContent />
    </PageWrapper>
  );
}
