import { apiFetch } from "@/lib/api/http";
import type {
  HomeStatItem,
  PublicHomepageResponse,
} from "@/lib/api/publicHomepage.types";
export function formatHomeStatCount(count: number): string {
  if (count >= 1_000_000) {
    return `${(count / 1_000_000).toFixed(count >= 10_000_000 ? 0 : 1).replace(/\.0$/, "")}M+`;
  }
  if (count >= 1_000) {
    return `${(count / 1_000).toFixed(count >= 10_000 ? 0 : 1).replace(/\.0$/, "")}K+`;
  }
  return `${count}`;
}

export function mapPublicStatsToDisplay(
  stats: PublicHomepageResponse["stats"] | null | undefined,
): HomeStatItem[] {
  if (!stats) {
    return [];
  }

  return [
    { value: formatHomeStatCount(stats.students_count), label: "Sinh viên" },
    { value: formatHomeStatCount(stats.subjects_count), label: "Học phần" },
    {
      value: formatHomeStatCount(stats.course_sections_count),
      label: "Lớp học phần",
    },
    { value: formatHomeStatCount(stats.lecturers_count), label: "Giảng viên" },
  ];
}

export function fetchPublicHomepage(): Promise<PublicHomepageResponse> {
  return apiFetch<PublicHomepageResponse>("/api/public/homepage");
}
