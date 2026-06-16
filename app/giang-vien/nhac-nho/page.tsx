import { LecturerNhacNhoContent } from "@/components/pages/lecturer/LecturerNhacNho";
import { PageWrapper } from "@/components/layouts/PageWrapper";

export default function Page() {
  return (
    <PageWrapper
      activeNav="/giang-vien/lop-hp"
      layout="dashboard"
      role="lecturer"
    >
      <LecturerNhacNhoContent />
    </PageWrapper>
  );
}
