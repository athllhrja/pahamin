import { beforeEach, describe, expect, it, vi } from "vitest";
import { getTranslation } from "@/lib/i18n/translations";
import { computeWeeklyWorkload } from "@/lib/schemas/calendar";
import type { MatrixTaskItem } from "@/lib/schemas/matrix";
import { useCalendarStore } from "@/lib/stores/calendar-store";

const mockToastSuccess = vi.fn();
const mockToastError = vi.fn();
const mockInsert = vi.fn();
const mockUpdateEq = vi.fn();
const mockDeleteEq = vi.fn();

vi.mock("sonner", () => ({
  toast: {
    success: (...args: unknown[]) => mockToastSuccess(...args),
    error: (...args: unknown[]) => mockToastError(...args),
  },
}));

vi.mock("@/lib/activity/log-activity", () => ({
  logUserActivity: vi.fn(),
}));

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    from: (table: string) => ({
      insert: (payload: unknown) => mockInsert(table, payload),
      update: (payload: unknown) => ({
        eq: (col: string, val: string) => mockUpdateEq(table, col, val, payload),
      }),
      delete: () => ({
        eq: (col: string, val: string) => mockDeleteEq(table, col, val),
      }),
    }),
  }),
}));

describe("useCalendarStore, weekly workload, and i18n", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useCalendarStore.setState({ agendas: [] });
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-test-key";
  });

  it("menolak agenda terbalik dan menyortir agenda baru menurut waktu mulai", async () => {
    mockInsert.mockResolvedValue({ error: null });
    const rejected = await useCalendarStore.getState().addAgenda("user-1", {
      judul: "Kuliah Salah",
      jenis: "kuliah",
      matkulId: null,
      mulaiPada: "2026-10-15T10:00:00+07:00",
      selesaiPada: "2026-10-15T09:00:00+07:00",
    });
    expect(rejected).toBe(false);
    expect(mockToastError).toHaveBeenCalled();

    await useCalendarStore.getState().addAgenda("user-1", {
      judul: "UAS Jaringan",
      jenis: "uas",
      matkulId: null,
      mulaiPada: "2026-10-20T08:00:00+07:00",
      selesaiPada: "2026-10-20T10:00:00+07:00",
    });
    await useCalendarStore.getState().addAgenda("user-1", {
      judul: "UTS Basis Data",
      jenis: "uts",
      matkulId: null,
      mulaiPada: "2026-10-15T08:00:00+07:00",
      selesaiPada: "2026-10-15T10:00:00+07:00",
    });

    const agendas = useCalendarStore.getState().agendas;
    expect(agendas.map((a) => a.judul)).toEqual(["UTS Basis Data", "UAS Jaringan"]);

    mockDeleteEq.mockResolvedValueOnce({ error: null });
    const removed = await useCalendarStore.getState().deleteAgenda(agendas[0].id);
    expect(removed).toBe(true);
    expect(useCalendarStore.getState().agendas).toHaveLength(1);
  });

  it("computeWeeklyWorkload menjumlah estimasiMenit dalam 7 hari WIB dan mengecualikan tugas DONE/ARCHIVED", () => {
    const tasks: MatrixTaskItem[] = [
      { id: "t1", judul: "T1", mendesak: true, penting: true, selesai: false, status: "TODO", posisi: 0, tenggat: "2026-10-13", estimasiMenit: 700, matkulId: "c1" },
      { id: "t2", judul: "T2", mendesak: false, penting: true, selesai: false, status: "IN_PROGRESS", posisi: 0, tenggat: "2026-10-16", estimasiMenit: 550, matkulId: "c1" },
      { id: "t3", judul: "T3", mendesak: true, penting: true, selesai: true, status: "DONE", posisi: 1, tenggat: "2026-10-14", estimasiMenit: 180, matkulId: "c1" },
      { id: "t4", judul: "T4", mendesak: false, penting: false, selesai: false, status: "ARCHIVED", posisi: 0, tenggat: "2026-10-14", estimasiMenit: 90, matkulId: null },
      { id: "t5", judul: "T5", mendesak: true, penting: false, selesai: false, status: "TODO", posisi: 0, tenggat: "2026-10-17", estimasiMenit: null, matkulId: null },
    ];
    const summary = computeWeeklyWorkload({
      tasks,
      agendas: [],
      now: new Date("2026-10-12T08:00:00+07:00"),
    });
    expect(summary.activeTasksInWindow).toBe(3);
    expect(summary.totalEstimatedMinutes).toBe(1250);
    expect(summary.unestimatedTaskCount).toBe(1);
    expect(summary.overloadWarning).toBe(true);
    expect(summary.byQuadrant.DO.totalMinutes).toBe(700);
    expect(summary.byCourse[0].key).toBe("c1");
  });

  it("menyediakan kamus terjemahan Bahasa Indonesia dan English tanpa fallback kosong", () => {
    const idDict = getTranslation("id");
    const enDict = getTranslation("en");
    expect(idDict.nav.matrix).toBe("Matriks Tugas");
    expect(enDict.nav.matrix).toBe("Task Matrix");
    expect(idDict.calendar.title).toBe("Kalender Akademik");
    expect(enDict.calendar.title).toBe("Academic Calendar");
    expect(enDict.history.downloadJson).toBe("Download JSON");
  });
});
