"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { IconButton } from "@/components/shared/layout/IconButton";
import { NotificationDetailModal } from "@/components/shared/layout/NotificationDetailModal";
import {
  fetchStudentNotifications,
  markAllStudentNotificationsRead,
  markStudentNotificationRead,
} from "@/lib/api/studentNotifications";
import type { StudentNotificationRow } from "@/lib/api/studentNotifications.types";

function notificationIcon(type: StudentNotificationRow["type"]): string {
  switch (type) {
    case "report":
      return "mark_email_read";
    case "reminder":
      return "campaign";
    case "grade":
      return "grade";
    case "violation":
      return "warning";
    default:
      return "notifications";
  }
}

interface StudentNotificationBellProps {
  initialUnreadCount?: number;
}

export function StudentNotificationBell({ initialUnreadCount = 0 }: StudentNotificationBellProps) {
  const router = useRouter();
  const panelRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(initialUnreadCount);
  const [items, setItems] = useState<StudentNotificationRow[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selected, setSelected] = useState<StudentNotificationRow | null>(null);

  const loadNotifications = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await fetchStudentNotifications({ limit: 15 });
      setItems(data.results);
      setUnreadCount(data.unread_count);
    } catch {
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open) {
      void loadNotifications();
    }
  }, [open, loadNotifications]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  const handleOpenItem = async (item: StudentNotificationRow) => {
    setSelected(item);
    if (!item.is_read) {
      try {
        const result = await markStudentNotificationRead(item.id);
        setUnreadCount(result.unread_count);
        setItems((prev) =>
          prev.map((row) =>
            row.id === item.id
              ? { ...row, is_read: true, read_at: result.notification.read_at }
              : row,
          ),
        );
      } catch {
        // keep showing detail even if mark-read fails
      }
    }
    setOpen(false);
  };

  const handleNavigate = () => {
    if (!selected?.action_url) return;
    setSelected(null);
    router.push(selected.action_url);
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllStudentNotificationsRead();
      setUnreadCount(0);
      setItems((prev) => prev.map((row) => ({ ...row, is_read: true })));
    } catch {
      // ignore
    }
  };

  return (
    <>
      <div className="relative" ref={panelRef}>
        <IconButton
          aria-expanded={open}
          aria-haspopup="true"
          className="relative"
          filled={unreadCount > 0}
          icon="notifications"
          label="Thông báo"
          onClick={() => setOpen((value) => !value)}
        />
        {unreadCount > 0 && (
          <span className="pointer-events-none absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-error px-1 text-[10px] font-bold text-on-error">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}

        {open && (
          <div className="absolute right-0 top-full z-50 mt-sm w-[min(24rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest shadow-lg">
            <div className="flex items-center justify-between border-b border-outline-variant/40 px-md py-sm">
              <p className="font-label-md font-semibold text-primary">Thông báo</p>
              {unreadCount > 0 && (
                <button
                  className="text-xs text-primary hover:underline"
                  onClick={() => void handleMarkAllRead()}
                  type="button"
                >
                  Đánh dấu đã đọc
                </button>
              )}
            </div>

            <div className="max-h-80 overflow-y-auto">
              {isLoading && (
                <p className="px-md py-lg text-center text-body-sm text-on-surface-variant">
                  Đang tải...
                </p>
              )}
              {!isLoading && items.length === 0 && (
                <p className="px-md py-lg text-center text-body-sm text-on-surface-variant">
                  Chưa có thông báo.
                </p>
              )}
              {!isLoading &&
                items.map((item) => (
                  <button
                    key={item.id}
                    className={`flex w-full items-start gap-sm border-b border-outline-variant/20 px-md py-sm text-left transition-colors hover:bg-surface-container-low ${
                      item.is_read ? "opacity-80" : "bg-primary-fixed/10"
                    }`}
                    onClick={() => void handleOpenItem(item)}
                    type="button"
                  >
                    <span className="material-symbols-outlined mt-0.5 shrink-0 text-[20px] text-primary">
                      {notificationIcon(item.type)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-label-md font-semibold text-on-surface">
                        {item.title}
                      </span>
                      <span className="mt-0.5 line-clamp-2 text-xs text-on-surface-variant">
                        {item.body}
                      </span>
                      <span className="mt-1 block text-[11px] text-on-surface-variant">
                        {item.created_at_label}
                        {item.sender_name ? ` · ${item.sender_name}` : ""}
                      </span>
                    </span>
                    {!item.is_read && (
                      <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary" />
                    )}
                  </button>
                ))}
            </div>

            <div className="border-t border-outline-variant/40 px-md py-sm">
              <Link
                className="text-xs font-medium text-primary hover:underline"
                href="/hoc-vien"
                onClick={() => setOpen(false)}
              >
                Xem tổng quan
              </Link>
            </div>
          </div>
        )}
      </div>

      {selected && (
        <NotificationDetailModal
          typeLabel={selected.type_label}
          title={selected.title}
          body={selected.body}
          meta={`${selected.created_at_label}${selected.sender_name ? ` · ${selected.sender_name}` : ""}`}
          actionLabel={
            selected.action_url
              ? selected.type === "report"
                ? "Xem khóa học"
                : "Xem chi tiết"
              : undefined
          }
          onClose={() => setSelected(null)}
          onAction={selected.action_url ? handleNavigate : undefined}
        />
      )}
    </>
  );
}
