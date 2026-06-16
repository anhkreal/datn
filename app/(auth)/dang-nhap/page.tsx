import { Suspense } from "react";
import { LoginCard } from "@/components/shared/auth/LoginCard";
import { PublicSiteLayout } from "@/components/shared/public/PublicSiteShell";

function LoginCardFallback() {
  return (
    <div className="flex min-h-[320px] items-center justify-center rounded-xl border border-outline-variant bg-surface-container-lowest p-xl text-on-surface-variant">
      Đang tải...
    </div>
  );
}

export default function LoginPage() {
  return (
    <PublicSiteLayout showLogin={false}>
      <main className="flex flex-grow items-center justify-center px-gutter py-xxl">
        <div className="w-full max-w-[440px]">
          <Suspense fallback={<LoginCardFallback />}>
            <LoginCard />
          </Suspense>
        </div>
      </main>
    </PublicSiteLayout>
  );
}
