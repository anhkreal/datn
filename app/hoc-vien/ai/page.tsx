import { StudentAiContent } from "@/components/pages/student/StudentAi";
import { PageWrapper } from "@/components/layouts/PageWrapper";

export default function Page() {
  return (
    <PageWrapper
      activeNav="/hoc-vien/ai"
      layout="dashboard"
      role="student"
    >
      <StudentAiContent />
    </PageWrapper>
  );
}
