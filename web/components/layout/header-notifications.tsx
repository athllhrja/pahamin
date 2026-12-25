"use client";

import { useState } from "react";
import { Bell } from "lucide-react";

interface NotificationItem {
  id: string;
  icon: string;
  title: string;
  desc: string;
  time: string;
  read: boolean;
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "welcome",
    icon: "👋",
    title: "Selamat datang di PahaMIn!",
    desc: "Mulai unggah materi PDF dan kelola prioritas tugasmu.",
    time: "Baru saja",
    read: false,
  },
  {
    id: "streak",
    icon: "🔥",
    title: "Pertahankan ritme belajarmu",
    desc: "Tanya materi di Ruang Paham hari ini untuk menjaga streak.",
    time: "1 jam lalu",
    read: true,
  },
];

interface HeaderNotificationsProps {
  open: boolean;
  onToggle: () => void;
}

export function HeaderNotifications({
  open,
  onToggle,
}: HeaderNotificationsProps) {
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    INITIAL_NOTIFICATIONS
  );
  const unreadCount = notifications.filter((item) => !item.read).length;

  return (
    <>
      <button
        type="button"
        aria-label="Notifikasi"
        onClick={onToggle}
        className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#6b7280] transition hover:bg-[#f3f4f6] hover:text-[#111827]"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500" />
        )}
      </button>

      {open && (
        <div className="ui-pop absolute top-11 right-0 z-40 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-[#e5e7eb] bg-white p-3 shadow-lg">
          <div className="mb-2 flex items-center justify-between px-2">
            <span className="text-sm font-semibold text-[#111827]">
              Notifikasi
            </span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() =>
                  setNotifications((prev) =>
                    prev.map((item) => ({ ...item, read: true }))
                  )
                }
                className="cursor-pointer text-xs font-medium text-[#2563eb] hover:underline"
              >
                Tandai semua dibaca
              </button>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            {notifications.map((item) => (
              <div
                key={item.id}
                className={`flex items-start gap-3 rounded-xl p-2.5 text-xs ${item.read ? "bg-white" : "bg-[#eff6ff]/70"}`}
              >
                <span className="text-base">{item.icon}</span>
                <div className="flex flex-1 flex-col">
                  <span className="font-semibold text-[#111827]">
                    {item.title}
                  </span>
                  <span className="mt-0.5 text-[#6b7280]">{item.desc}</span>
                  <span className="mt-1 text-[11px] text-[#9ca3af]">
                    {item.time}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
