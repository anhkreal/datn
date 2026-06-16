import { LecturerNganHangCauHoiContent } from "@/components/pages/lecturer/LecturerNganHangCauHoi";
import { PageWrapper } from "@/components/layouts/PageWrapper";

export default function Page() {
  return (
    <PageWrapper
      activeNav="/giang-vien/ngan-hang-cau-hoi"
      layout="dashboard"
      role="lecturer"
    >
      <LecturerNganHangCauHoiContent />
    </PageWrapper>
  );
}
