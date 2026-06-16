export type LecturerNotificationType =
  | "system"
  | "reminder"
  | "grade"
  | "violation"
  | "report";

export interface LecturerNotificationRow {
  id: number;
  notification_id: number;
  type: LecturerNotificationType;
  type_label: string;
  title: string;
  body: string;
  action_url: string | null;
  sender_name: string | null;
  created_at: string;
  created_at_label: string;
  read_at: string | null;
  is_read: boolean;
}

export interface LecturerNotificationListResponse {
  unread_count: number;
  count: number;
  results: LecturerNotificationRow[];
}

export interface LecturerNotificationMarkReadResponse {
  updated: boolean;
  notification: LecturerNotificationRow;
  unread_count: number;
}

export interface SectionReminderResponse {
  id: number;
  section_id: number;
  section_code: string;
  recipient_count: number;
  message: string;
  sent_at: string;
}
