import { ActiveSectionsSection } from "@/components/shared/home/ActiveSectionsSection";
import { GuideSection } from "@/components/shared/home/GuideSection";
import { HeroSection } from "@/components/shared/home/HeroSection";
import { QuickStartSection } from "@/components/shared/home/QuickStartSection";
import { RolePortalSection } from "@/components/shared/home/RolePortalSection";
import { SystemModulesSection } from "@/components/shared/home/SystemModulesSection";
import { PublicSiteLayout } from "@/components/shared/public/PublicSiteShell";

export default function Home() {
  return (
    <PublicSiteLayout>
      <main>
        <HeroSection />
        <QuickStartSection />
        <RolePortalSection />
        <ActiveSectionsSection />
        <GuideSection />
        <SystemModulesSection />
      </main>
    </PublicSiteLayout>
  );
}
