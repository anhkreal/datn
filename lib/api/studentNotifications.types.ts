export type StudentNotificationType =
  | "system"
  | "reminder"
  | "grade"
  | "violation"
  | "report";

export interface StudentNotificationRow {
  id: number;
  notification_id: number;
  type: StudentNotificationType;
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

export interface StudentNotificationListResponse {
  unread_count: number;
  count: number;
  results: StudentNotificationRow[];
}

export interface StudentNotificationMarkReadResponse {
  updated: boolean;
  notification: StudentNotificationRow;
  unread_count: number;
}
