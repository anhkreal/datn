import { ProfileSettingsContent } from "@/components/pages/shared/ProfileSettingsContent";
import { PageWrapper } from "@/components/layouts/PageWrapper";

export default function Page() {
  return (
    <PageWrapper
      activeNav="/giang-vien/cai-dat"
      layout="dashboard"
      role="lecturer"
    >
      <ProfileSettingsContent role="lecturer" />
    </PageWrapper>
  );
}
