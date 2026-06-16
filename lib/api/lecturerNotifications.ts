import { apiFetch } from "@/lib/api/http";
import type {
  LecturerNotificationListResponse,
  LecturerNotificationMarkReadResponse,
  SectionReminderResponse,
} from "@/lib/api/lecturerNotifications.types";

export function fetchLecturerNotifications(params?: {
  limit?: number;
  unread_only?: boolean;
}): Promise<LecturerNotificationListResponse> {
  const search = new URLSearchParams();
  if (params?.limit) search.set("limit", String(params.limit));
  if (params?.unread_only) search.set("unread_only", "true");
  const query = search.toString();
  return apiFetch<LecturerNotificationListResponse>(
    `/api/lecturer/notifications${query ? `?${query}` : ""}`,
  );
}

export function markLecturerNotificationRead(
  recipientId: number,
): Promise<LecturerNotificationMarkReadResponse> {
  return apiFetch<LecturerNotificationMarkReadResponse>(
    `/api/lecturer/notifications/${recipientId}/read`,
    { method: "PATCH" },
  );
}

export function markAllLecturerNotificationsRead(): Promise<{
  updated_count: number;
  unread_count: number;
}> {
  return apiFetch(`/api/lecturer/notifications/read-all`, { method: "POST" });
}

export function sendSectionReminder(
  sectionId: number,
  message: string,
): Promise<SectionReminderResponse> {
  return apiFetch<SectionReminderResponse>(
    `/api/lecturer/course-sections/${sectionId}/reminders`,
    {
      method: "POST",
      body: JSON.stringify({ message }),
    },
  );
}
