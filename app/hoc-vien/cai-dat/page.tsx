import { ProfileSettingsContent } from "@/components/pages/shared/ProfileSettingsContent";
import { PageWrapper } from "@/components/layouts/PageWrapper";

export default function Page() {
  return (
    <PageWrapper
      activeNav="/hoc-vien/cai-dat"
      layout="dashboard"
      role="student"
    >
      <ProfileSettingsContent role="student" />
    </PageWrapper>
  );
}
