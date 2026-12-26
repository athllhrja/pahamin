import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  buildReminderCandidates,
  STREAK_NOTIFICATION_TARGET_ID,
} from "@/lib/notifications/reminders";
import { computeProductivitySummary } from "@/lib/productivity/stats";
import { parseReminderThresholdDays } from "@/lib/profile/preference-sync";
import type { MatrixTaskItem } from "@/lib/schemas/matrix";
import { useNotificationStore } from "@/lib/stores/notification-store";

const mockUpsert = vi.fn();
const mockUpdateEq = vi.fn();
const mockNotifOrder = vi.fn();

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    auth: {
      getUser: async () => ({ data: { user: { id: "user-1" } } }),
    },
    from: (table: string) => {
      if (table === "profil_pengguna") {
        return {
          select: () => ({
            eq: () => ({
              maybeSingle: async () => ({
                data: {
                  preferensi: { taskReminder: true, streakNotification: true, ambangPengingatHari: 3 },
                  streak_belajar: 4,
                },
                error: null,
              }),
            }),
          }),
        };
      }
      if (table === "tugas") {
        return {
          select: () => ({
            eq: async () => ({
              data: [
                {
                  tugas_id: "11111111-1111-4111-8111-111111111111",
                  judul: "Tugas Besok",
                  mendesak: true,
                  penting: true,
                  selesai: false,
                  posisi: 0,
                  tenggat: "2026-12-27",
                  status_tugas: "TODO",
                },
              ],
              error: null,
            }),
          }),
        };
      }
      if (table === "pesan_chat") {
        return {
          select: () => ({
            eq: () => ({
              eq: () => ({
                gte: async () => ({ count: 0, error: null }),
              }),
            }),
          }),
        };
      }
      return {
        upsert: (rows: unknown, opts: unknown) => {
          mockUpsert(rows, opts);
          return Promise.resolve({ error: null });
        },
        select: () => ({
          eq: () => ({
            order: () => ({
              limit: () => mockNotifOrder(),
            }),
          }),
        }),
        update: (payload: unknown) => ({
          eq: (_c: string, val: string) => ({
            eq: () => {
              mockUpdateEq(payload, val);
              return Promise.resolve({ error: null });
            },
          }),
        }),
      };
    },
  }),
}));

describe("P1 productivity, reminders, and persistent notification sync", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key";
    useNotificationStore.setState({
      readIds: [],
      items: [],
      synced: false,
      activeUserId: null,
    });
  });

  it("mengelompokkan selesai_pada 23:55 WIB vs 00:05 WIB sesuai batas hari WIB (FR-PROD-01)", () => {
    const tasks: MatrixTaskItem[] = [
      {
        id: "t-2355",
        judul: "Selesai 23:55 WIB",
        mendesak: true,
        penting: true,
        selesai: true,
        status: "DONE",
        posisi: 0,
        tenggat: "2026-12-26",
        selesaiPada: "2026-12-26T16:55:00.000Z",
        matkulId: "c-1",
      },
      {
        id: "t-0005",
        judul: "Selesai 00:05 WIB besoknya",
        mendesak: true,
        penting: true,
        selesai: true,
        status: "DONE",
        posisi: 1,
        tenggat: "2026-12-26",
        selesaiPada: "2026-12-26T17:05:00.000Z",
        matkulId: "c-2",
      },
      {
        id: "t-archived",
        judul: "Terlambat Tapi Diarsipkan",
        mendesak: false,
        penting: true,
        selesai: false,
        status: "ARCHIVED",
        posisi: 2,
        tenggat: "2026-12-20",
        matkulId: "c-1",
      },
    ];

    const summary = computeProductivitySummary(tasks, {
      period: "30d",
      now: new Date("2026-12-27T03:00:00.000Z"),
    });

    expect(summary.todayWib).toBe("2026-12-27");
    expect(summary.completedTotal).toBe(2);
    expect(summary.completedOnTime).toBe(1);
    expect(summary.completedLate).toBe(1);
    expect(summary.activeOverdue).toBe(0);

    const courseOnly = computeProductivitySummary(tasks, {
      period: "7d",
      allowedCourseIds: new Set(["c-1"]),
      now: new Date("2026-12-27T03:00:00.000Z"),
    });
    expect(courseOnly.completedTotal).toBe(1);
    expect(courseOnly.onTimePercentage).toBe(100);
  });

  it("membatasi ambang pengingat 1..7 hari dan mematuhi opt-out preferensi (FR-SET-05/08)", () => {
    expect(parseReminderThresholdDays(null)).toBe(2);
    expect(parseReminderThresholdDays({ ambangPengingatHari: "" })).toBe(2);
    expect(parseReminderThresholdDays({ ambangPengingatHari: 0 })).toBe(1);
    expect(parseReminderThresholdDays({ ambangPengingatHari: 14 })).toBe(7);

    const now = new Date("2026-12-26T04:00:00.000Z");
    const tasks: MatrixTaskItem[] = [
      { id: "a", judul: "Overdue", mendesak: true, penting: true, selesai: false, posisi: 0, tenggat: "2026-12-25", status: "IN_PROGRESS" },
      { id: "b", judul: "Due H+2", mendesak: false, penting: true, selesai: false, posisi: 1, tenggat: "2026-12-28", status: "TODO" },
      { id: "c", judul: "Done Task", mendesak: true, penting: true, selesai: true, posisi: 2, tenggat: "2026-12-25", status: "DONE" },
    ];

    const allOn = buildReminderCandidates({
      tasks,
      preferences: { taskReminder: true, streakNotification: true },
      reminderDays: 2,
      streakCount: 5,
      hasAskedToday: false,
      now,
    });
    expect(allOn.map((c) => `${c.jenis}:${c.targetId}`)).toEqual([
      "task_overdue:a",
      "task_due:b",
      `streak:${STREAK_NOTIFICATION_TARGET_ID}`,
    ]);

    const muted = buildReminderCandidates({
      tasks,
      preferences: { taskReminder: false, streakNotification: false },
      reminderDays: 2,
      streakCount: 5,
      hasAskedToday: false,
      now,
    });
    expect(muted).toEqual([]);
  });

  it("menyinkronkan notifikasi secara idempoten dengan ignoreDuplicates dan menyimpan dibaca ke DB (NFR-REL-05)", async () => {
    const notifId = "22222222-2222-4222-8222-222222222222";
    mockNotifOrder.mockResolvedValue({
      data: [
        {
          notifikasi_id: notifId,
          jenis: "streak",
          target_id: STREAK_NOTIFICATION_TARGET_ID,
          tanggal_pemicu: "2026-12-26",
          judul: "Jaga Streak Hari Ini",
          pesan: "Pertahankan streak 4 hari.",
          dibaca: false,
        },
      ],
      error: null,
    });

    await useNotificationStore.getState().syncNotifications();
    await useNotificationStore.getState().syncNotifications();

    expect(mockUpsert).toHaveBeenCalledTimes(2);
    expect(mockUpsert).toHaveBeenLastCalledWith(
      expect.any(Array),
      expect.objectContaining({
        onConflict: "user_id,jenis,target_id,tanggal_pemicu",
        ignoreDuplicates: true,
      })
    );
    expect(useNotificationStore.getState().synced).toBe(true);
    expect(useNotificationStore.getState().items).toHaveLength(1);

    await useNotificationStore.getState().markItemRead(notifId);
    expect(mockUpdateEq).toHaveBeenCalledWith({ dibaca: true }, notifId);
    expect(useNotificationStore.getState().items[0].defaultRead).toBe(true);
  });
});
