import { AdminImportCsvContent } from "@/components/pages/admin/AdminImportCsv";
import { PageWrapper } from "@/components/layouts/PageWrapper";

export default function Page() {
  return (
    <PageWrapper
      activeNav="/admin/import-csv"
      layout="dashboard"
      role="admin"
    >
      <AdminImportCsvContent />
    </PageWrapper>
  );
}
