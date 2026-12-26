"use client";

import { useEffect } from "react";
import { Bell } from "lucide-react";
import {
  INITIAL_NOTIFICATIONS,
  isNotificationRead,
  useNotificationStore,
} from "@/lib/stores/notification-store";
import { cn } from "@/lib/utils";

interface HeaderNotificationsProps {
  open: boolean;
  onToggle: () => void;
}

export function HeaderNotifications({
  open,
  onToggle,
}: HeaderNotificationsProps) {
  const readIds = useNotificationStore((state) => state.readIds);
  const items = useNotificationStore((state) => state.items);
  const synced = useNotificationStore((state) => state.synced);
  const markAllRead = useNotificationStore((state) => state.markAllRead);
  const markItemRead = useNotificationStore((state) => state.markItemRead);
  const syncNotifications = useNotificationStore(
    (state) => state.syncNotifications
  );

  useEffect(() => {
    void syncNotifications?.();
  }, [syncNotifications]);

  const sourceItems = synced ? (items ?? []) : INITIAL_NOTIFICATIONS;
  const notifications = sourceItems.map((item) => ({
    ...item,
    read: isNotificationRead(item, readIds),
  }));
  const unreadCount = notifications.filter((item) => !item.read).length;

  return (
    <>
      <button
        type="button"
        aria-label="Notifikasi"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={onToggle}
        className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#6b7280] transition hover:bg-[#f3f4f6] hover:text-[#111827] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none dark:text-muted-foreground dark:hover:bg-accent dark:hover:text-foreground"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500" />
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Notifikasi"
          className="ui-pop absolute top-11 right-0 z-40 max-h-[70vh] w-80 max-w-[calc(100vw-2rem)] overflow-y-auto overscroll-contain rounded-2xl border border-[#e5e7eb] bg-white p-3 shadow-lg dark:border-border dark:bg-card"
        >
          <div className="mb-2 flex items-center justify-between px-2">
            <span className="text-sm font-semibold text-[#111827] dark:text-foreground">
              Notifikasi
            </span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="cursor-pointer rounded text-xs font-medium text-[#2563eb] hover:underline focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none"
              >
                Tandai semua dibaca
              </button>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            {notifications.length === 0 ? (
              <p className="px-2 py-4 text-center text-xs text-[#6b7280] dark:text-muted-foreground">
                Belum ada pengingat atau notifikasi aktif.
              </p>
            ) : (
              notifications.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (!item.read) {
                      void markItemRead?.(item.id);
                    }
                  }}
                  className={cn(
                    "flex w-full cursor-pointer items-start gap-3 rounded-xl p-2.5 text-left text-xs transition hover:opacity-90 focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none",
                    item.read
                      ? "bg-white dark:bg-card"
                      : "bg-[#eff6ff]/70 dark:bg-accent/50"
                  )}
                >
                  <span className="text-base">{item.icon}</span>
                  <div className="flex flex-1 flex-col">
                    <span className="font-semibold text-[#111827] dark:text-foreground">
                      {item.title}
                    </span>
                    <span className="mt-0.5 text-[#6b7280] dark:text-muted-foreground">
                      {item.desc}
                    </span>
                    <span className="mt-1 text-[11px] text-[#9ca3af] dark:text-muted-foreground">
                      {item.time}
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </>
  );
}
