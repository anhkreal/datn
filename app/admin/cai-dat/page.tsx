import { ProfileSettingsContent } from "@/components/pages/shared/ProfileSettingsContent";
import { PageWrapper } from "@/components/layouts/PageWrapper";

export default function Page() {
  return (
    <PageWrapper
      activeNav="/admin/cai-dat"
      layout="dashboard"
      role="admin"
    >
      <ProfileSettingsContent role="admin" />
    </PageWrapper>
  );
}
