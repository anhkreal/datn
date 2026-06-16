import { apiFetch } from "@/lib/api/http";
import type {
  StudentNotificationListResponse,
  StudentNotificationMarkReadResponse,
} from "@/lib/api/studentNotifications.types";

export function fetchStudentNotifications(params?: {
  limit?: number;
  unread_only?: boolean;
}): Promise<StudentNotificationListResponse> {
  const search = new URLSearchParams();
  if (params?.limit) search.set("limit", String(params.limit));
  if (params?.unread_only) search.set("unread_only", "true");
  const query = search.toString();
  return apiFetch<StudentNotificationListResponse>(
    `/api/student/notifications${query ? `?${query}` : ""}`,
  );
}

export function markStudentNotificationRead(
  recipientId: number,
): Promise<StudentNotificationMarkReadResponse> {
  return apiFetch<StudentNotificationMarkReadResponse>(
    `/api/student/notifications/${recipientId}/read`,
    { method: "PATCH" },
  );
}

export function markAllStudentNotificationsRead(): Promise<{ updated_count: number; unread_count: number }> {
  return apiFetch<{ updated_count: number; unread_count: number }>(
    "/api/student/notifications/read-all",
    { method: "POST" },
  );
}
