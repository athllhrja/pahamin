import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { safeLocalStorage } from "@/lib/stores/safe-storage";

export interface NotificationItem {
  id: string;
  icon: string;
  title: string;
  desc: string;
  time: string;
  defaultRead: boolean;
}

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "welcome",
    icon: "👋",
    title: "Selamat datang di PahaMIn!",
    desc: "Mulai unggah materi PDF dan kelola prioritas tugasmu.",
    time: "Baru saja",
    defaultRead: false,
  },
  {
    id: "streak",
    icon: "🔥",
    title: "Pertahankan ritme belajarmu",
    desc: "Tanya materi di Ruang Paham hari ini untuk menjaga streak.",
    time: "1 jam lalu",
    defaultRead: true,
  },
];

interface NotificationState {
  readIds: string[];
  markAllRead: () => void;
}

export function isNotificationRead(
  item: NotificationItem,
  readIds: string[]
): boolean {
  return item.defaultRead || readIds.includes(item.id);
}

export const useNotificationStore = create<NotificationState>()(
  persist(
    (set) => ({
      readIds: [],
      markAllRead: () =>
        set((state) => ({
          readIds: Array.from(
            new Set([
              ...state.readIds,
              ...INITIAL_NOTIFICATIONS.map((item) => item.id),
            ])
          ),
        })),
    }),
    {
      name: "pahamin-notifications",
      storage: createJSONStorage(() => safeLocalStorage),
      partialize: (state) => ({ readIds: state.readIds }),
    }
  )
);
