import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  buildReminderCandidates,
  type NotificationKind,
} from "@/lib/notifications/reminders";
import { parseReminderThresholdDays } from "@/lib/profile/preference-sync";
import { parseUserPreferences } from "@/lib/schemas/settings";
import type { MatrixTaskItem, TaskStatus } from "@/lib/schemas/matrix";
import { safeLocalStorage } from "@/lib/stores/safe-storage";
import { createClient } from "@/lib/supabase/client";
import { getJakartaTodayIso } from "@/lib/utils/classify-task";

export interface NotificationItem {
  id: string;
  icon: string;
  title: string;
  desc: string;
  time: string;
  defaultRead: boolean;
  kind?: NotificationKind;
  targetId?: string;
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
  items: NotificationItem[];
  synced: boolean;
  activeUserId: string | null;
  syncNotifications: () => Promise<void>;
  markItemRead: (id: string) => Promise<void>;
  markAllRead: () => void;
}

export function isNotificationRead(
  item: NotificationItem,
  readIds: string[]
): boolean {
  return item.defaultRead || readIds.includes(item.id);
}

let activeNotificationSync: Promise<void> | null = null;

function hasSupabaseClientEnv(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

function isMissingRelationOrColumnError(error: {
  code?: string;
  message?: string;
} | null): boolean {
  if (!error) return false;
  return (
    error.code === "42P01" ||
    error.code === "42703" ||
    error.code === "PGRST204" ||
    error.code === "PGRST205" ||
    Boolean(error.message?.includes("notifikasi_pengguna")) ||
    Boolean(error.message?.includes("status_tugas"))
  );
}

function iconForKind(kind: NotificationKind): string {
  if (kind === "task_overdue") return "⚠️";
  if (kind === "task_due") return "⏰";
  if (kind === "streak") return "🔥";
  return "👋";
}

function parseTaskStatus(raw: unknown, selesai: boolean): TaskStatus {
  if (raw === "TODO" || raw === "IN_PROGRESS" || raw === "DONE" || raw === "ARCHIVED") {
    return raw;
  }
  return selesai ? "DONE" : "TODO";
}

async function fetchTasksForNotifications(userId: string): Promise<MatrixTaskItem[]> {
  const supabase = createClient();
  const fullRes = await supabase
    .from("tugas")
    .select("tugas_id, judul, mendesak, penting, selesai, posisi, tenggat, status_tugas")
    .eq("user_id", userId);

  let rows: Array<Record<string, unknown>> = [];
  if (!fullRes.error) {
    rows = (fullRes.data ?? []) as Array<Record<string, unknown>>;
  } else if (isMissingRelationOrColumnError(fullRes.error)) {
    const fallback = await supabase
      .from("tugas")
      .select("tugas_id, judul, mendesak, penting, selesai, posisi, tenggat")
      .eq("user_id", userId);
    rows = (fallback.data ?? []) as Array<Record<string, unknown>>;
  }

  return rows.map((row, idx) => {
    const selesai = Boolean(row.selesai);
    const status = parseTaskStatus(row.status_tugas, selesai);
    return {
      id: String(row.tugas_id),
      judul: String(row.judul),
      mendesak: Boolean(row.mendesak),
      penting: Boolean(row.penting),
      selesai: status === "DONE" || selesai,
      posisi: typeof row.posisi === "number" ? row.posisi : idx,
      tenggat: typeof row.tenggat === "string" ? row.tenggat : null,
      status,
    };
  });
}

function mapNotificationRows(
  rows: Array<Record<string, unknown>>,
  todayWib: string
): NotificationItem[] {
  return rows.map((row) => {
    const jenisRaw = String(row.jenis ?? "system");
    const kind: NotificationKind =
      jenisRaw === "task_due" ||
      jenisRaw === "task_overdue" ||
      jenisRaw === "streak" ||
      jenisRaw === "system"
        ? jenisRaw
        : "system";
    const tanggal = typeof row.tanggal_pemicu === "string" ? row.tanggal_pemicu : "";
    return {
      id: String(row.notifikasi_id),
      icon: iconForKind(kind),
      title: String(row.judul ?? "Notifikasi"),
      desc: String(row.pesan ?? ""),
      time: tanggal === todayWib ? "Hari ini" : tanggal,
      defaultRead: Boolean(row.dibaca),
      kind,
      targetId: typeof row.target_id === "string" ? row.target_id : undefined,
    };
  });
}

export const useNotificationStore = create<NotificationState>()(
  persist(
    (set, get) => ({
      readIds: [],
      items: [],
      synced: false,
      activeUserId: null,
      syncNotifications: async () => {
        if (!hasSupabaseClientEnv()) return;
        if (activeNotificationSync) return activeNotificationSync;

        activeNotificationSync = (async () => {
          try {
            const supabase = createClient();
            const { data: authData } = await supabase.auth.getUser();
            const user = authData?.user;
            if (!user) return;

            const todayWib = getJakartaTodayIso();
            const [profileRes, tasks, chatRes] = await Promise.all([
              supabase
                .from("profil_pengguna")
                .select("preferensi, streak_belajar")
                .eq("user_id", user.id)
                .maybeSingle(),
              fetchTasksForNotifications(user.id),
              supabase
                .from("pesan_chat")
                .select("pesan_id", { count: "exact", head: true })
                .eq("user_id", user.id)
                .eq("peran", "user")
                .gte("dibuat_pada", `${todayWib}T00:00:00+07:00`),
            ]);

            const preferences = parseUserPreferences(profileRes.data?.preferensi);
            const reminderDays = parseReminderThresholdDays(profileRes.data?.preferensi);
            const streakCount =
              typeof profileRes.data?.streak_belajar === "number"
                ? profileRes.data.streak_belajar
                : 0;
            const hasAskedToday = (chatRes.count ?? 0) > 0;

            const candidates = buildReminderCandidates({
              tasks,
              preferences,
              reminderDays,
              streakCount,
              hasAskedToday,
            });

            if (candidates.length > 0) {
              const { error: upsertError } = await supabase
                .from("notifikasi_pengguna")
                .upsert(
                  candidates.map((item) => ({
                    user_id: user.id,
                    jenis: item.jenis,
                    target_id: item.targetId,
                    tanggal_pemicu: item.tanggalPemicu,
                    judul: item.judul,
                    pesan: item.pesan,
                  })),
                  {
                    onConflict: "user_id,jenis,target_id,tanggal_pemicu",
                    ignoreDuplicates: true,
                  }
                );
              if (upsertError && isMissingRelationOrColumnError(upsertError)) {
                return;
              }
            }

            const { data: notifRows, error: notifError } = await supabase
              .from("notifikasi_pengguna")
              .select("notifikasi_id, jenis, target_id, tanggal_pemicu, judul, pesan, dibaca, dibuat_pada")
              .eq("user_id", user.id)
              .order("dibuat_pada", { ascending: false })
              .limit(30);

            if (notifError) {
              if (!isMissingRelationOrColumnError(notifError)) {
                console.error("gagal memuat notifikasi pengguna", notifError);
              }
              return;
            }

            const mapped = mapNotificationRows(
              (notifRows ?? []) as Array<Record<string, unknown>>,
              todayWib
            );
            set({ items: mapped, synced: true, activeUserId: user.id });
          } catch (error: unknown) {
            console.error("error menyinkronkan notifikasi", error);
          } finally {
            activeNotificationSync = null;
          }
        })();

        return activeNotificationSync;
      },
      markItemRead: async (id: string) => {
        const state = get();
        set({
          readIds: Array.from(new Set([...state.readIds, id])),
          items: state.items.map((item) =>
            item.id === id ? { ...item, defaultRead: true } : item
          ),
        });

        const isBuiltin = INITIAL_NOTIFICATIONS.some((item) => item.id === id);
        if (!isBuiltin && hasSupabaseClientEnv() && state.synced && state.activeUserId) {
          const supabase = createClient();
          const { error } = await supabase
            .from("notifikasi_pengguna")
            .update({ dibaca: true })
            .eq("notifikasi_id", id)
            .eq("user_id", state.activeUserId);
          if (error && !isMissingRelationOrColumnError(error)) {
            console.error("gagal menandai notifikasi dibaca", error);
          }
        }
      },
      markAllRead: () => {
        const state = get();
        set({
          readIds: Array.from(
            new Set([
              ...state.readIds,
              ...INITIAL_NOTIFICATIONS.map((item) => item.id),
              ...state.items.map((item) => item.id),
            ])
          ),
          items: state.items.map((item) => ({ ...item, defaultRead: true })),
        });

        if (hasSupabaseClientEnv() && state.synced && state.activeUserId) {
          const supabase = createClient();
          void supabase
            .from("notifikasi_pengguna")
            .update({ dibaca: true })
            .eq("user_id", state.activeUserId)
            .eq("dibaca", false)
            .then(({ error }) => {
              if (error && !isMissingRelationOrColumnError(error)) {
                console.error("gagal menandai semua notifikasi dibaca", error);
              }
            });
        }
      },
    }),
    {
      name: "pahamin-notifications",
      storage: createJSONStorage(() => safeLocalStorage),
      partialize: (state) => ({ readIds: state.readIds }),
    }
  )
);
