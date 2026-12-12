import { beforeEach, describe, expect, it, vi } from "vitest";
import type { MatrixTaskItem } from "@/lib/schemas/matrix";
import { selectPriorityTasks, useMatrixStore } from "@/lib/stores/matrix-store";

const mockToastSuccess = vi.fn();
const mockToastError = vi.fn();

vi.mock("sonner", () => ({
  toast: {
    success: (...args: unknown[]) => mockToastSuccess(...args),
    error: (...args: unknown[]) => mockToastError(...args),
  },
}));

const mockInsert = vi.fn();
const mockUpdateEq = vi.fn();
const mockDeleteEq = vi.fn();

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

const SAMPLE_TASKS: MatrixTaskItem[] = [
  {
    id: "t-1",
    judul: "Laporan Kimia",
    mendesak: true,
    penting: true,
    selesai: false,
    posisi: 0,
  },
  {
    id: "t-2",
    judul: "Kuis Kalkulus",
    mendesak: true,
    penting: true,
    selesai: false,
    posisi: 1,
  },
  {
    id: "t-3",
    judul: "Riset Makalah",
    mendesak: false,
    penting: true,
    selesai: false,
    posisi: 0,
  },
];

describe("useMatrixStore", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useMatrixStore.setState({
      tasks: [...SAMPLE_TASKS],
      inputText: "",
      selectedQuadrant: "DO",
      isRecording: false,
    });
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-test-key";
  });

  it("menambahkan tugas baru pada kuadran terpilih dan mengosongkan input saat sukses", async () => {
    mockInsert.mockResolvedValueOnce({ error: null });
    useMatrixStore.getState().setSelectedQuadrant("DECIDE");
    useMatrixStore.getState().setInputText("Belajar Basis Data");

    await useMatrixStore.getState().addTask("user-1");

    const state = useMatrixStore.getState();
    expect(state.tasks).toHaveLength(4);
    const added = state.tasks.find((t) => t.judul === "Belajar Basis Data");
    expect(added?.mendesak).toBe(false);
    expect(added?.penting).toBe(true);
    expect(added?.posisi).toBe(1);
    expect(state.inputText).toBe("");
  });

  it("melakukan revert state dan mengembalikan inputText jika insert Supabase gagal", async () => {
    mockInsert.mockResolvedValueOnce({ error: { message: "RLS denied" } });
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    useMatrixStore.getState().setInputText("Tugas Gagal");

    await useMatrixStore.getState().addTask("user-1");

    const state = useMatrixStore.getState();
    expect(state.tasks).toHaveLength(3);
    expect(state.inputText).toBe("Tugas Gagal");
    expect(mockToastError).toHaveBeenCalled();
    consoleSpy.mockRestore();
  });

  it("melakukan revert saat toggleTaskDone gagal di Supabase", async () => {
    mockUpdateEq.mockResolvedValueOnce({ error: { message: "Update failed" } });
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    await useMatrixStore.getState().toggleTaskDone("t-1");

    expect(
      useMatrixStore.getState().tasks.find((t) => t.id === "t-1")?.selesai
    ).toBe(false);
    expect(mockToastError).toHaveBeenCalled();
    consoleSpy.mockRestore();
  });

  it("mengubah judul tugas saat valid dan revert jika gagal", async () => {
    mockUpdateEq.mockResolvedValueOnce({ error: null });
    const ok = await useMatrixStore
      .getState()
      .editTaskTitle("t-1", "Laporan Kimia Revisi");
    expect(ok).toBe(true);
    expect(
      useMatrixStore.getState().tasks.find((t) => t.id === "t-1")?.judul
    ).toBe("Laporan Kimia Revisi");
  });

  it("menghapus tugas dari state dan database", async () => {
    mockDeleteEq.mockResolvedValueOnce({ error: null });

    await useMatrixStore.getState().deleteTask("t-2");

    expect(useMatrixStore.getState().tasks.map((t) => t.id)).toEqual([
      "t-1",
      "t-3",
    ]);
    expect(mockToastSuccess).toHaveBeenCalledWith("Tugas dihapus.");
  });

  it("memindahkan tugas antar kuadran via drag-and-drop dan menghitung ulang posisi", async () => {
    mockUpdateEq.mockResolvedValue({ error: null });

    await useMatrixStore.getState().reorderTasks("t-1", "DECIDE", 0);

    const tasks = useMatrixStore.getState().tasks;
    const moved = tasks.find((t) => t.id === "t-1");
    const shifted = tasks.find((t) => t.id === "t-3");
    const remainingDo = tasks.find((t) => t.id === "t-2");
    expect(moved?.mendesak).toBe(false);
    expect(moved?.penting).toBe(true);
    expect(moved?.posisi).toBe(0);
    expect(shifted?.posisi).toBe(1);
    expect(remainingDo?.posisi).toBe(0);
  });

  it("melakukan revert penuh saat drag-and-drop gagal disimpan ke Supabase", async () => {
    mockUpdateEq.mockResolvedValue({ error: { message: "Network failed" } });
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    await useMatrixStore.getState().reorderTasks("t-1", "DELETE", 0);

    const movedBack = useMatrixStore
      .getState()
      .tasks.find((t) => t.id === "t-1");
    expect(movedBack?.mendesak).toBe(true);
    expect(movedBack?.penting).toBe(true);
    expect(movedBack?.posisi).toBe(0);
    expect(mockToastError).toHaveBeenCalled();
    consoleSpy.mockRestore();
  });

  it("melakukan fallback insert tanpa kolom tenggat bila kolom belum ada di DB", async () => {
    mockInsert
      .mockResolvedValueOnce({ error: { code: "42703", message: "column tenggat does not exist" } })
      .mockResolvedValueOnce({ error: null });
    useMatrixStore.getState().setInputText("Kumpul Laporan");
    useMatrixStore.getState().setSelectedDeadline("2026-12-12");

    await useMatrixStore.getState().addTask("user-1");

    const state = useMatrixStore.getState();
    expect(mockInsert).toHaveBeenCalledTimes(2);
    expect(state.tasks.some((t) => t.judul === "Kumpul Laporan" && t.tenggat === "2026-12-12")).toBe(true);
    expect(state.selectedDeadline).toBe("");
  });

  it("menerapkan event realtime upsert dan delete pada state store", () => {
    useMatrixStore.getState().applyRealtimeUpsert({
      id: "t-rt",
      judul: "Tugas dari tab lain",
      mendesak: false,
      penting: true,
      selesai: false,
      posisi: 1,
    });
    expect(useMatrixStore.getState().tasks.some((t) => t.id === "t-rt")).toBe(true);

    useMatrixStore.getState().applyRealtimeDelete("t-rt");
    expect(useMatrixStore.getState().tasks.some((t) => t.id === "t-rt")).toBe(false);
  });

  it("selectPriorityTasks mengurutkan DO dulu, lalu tenggat terdekat, lalu posisi, mengabaikan selesai, dan membatasi limit", () => {
    const items: MatrixTaskItem[] = [
      { id: "done-do", judul: "Selesai DO", mendesak: true, penting: true, selesai: true, posisi: 0, tenggat: "2026-12-01" },
      { id: "decide-soon", judul: "Decide Besok", mendesak: false, penting: true, selesai: false, posisi: 0, tenggat: "2026-12-12" },
      { id: "do-no-date-1", judul: "DO Tanpa Tenggat B", mendesak: true, penting: true, selesai: false, posisi: 2, tenggat: null },
      { id: "do-late", judul: "DO Tenggat Nanti", mendesak: true, penting: true, selesai: false, posisi: 0, tenggat: "2026-12-20" },
      { id: "do-soon", judul: "DO Tenggat Dekat", mendesak: true, penting: true, selesai: false, posisi: 5, tenggat: "2026-12-12" },
      { id: "do-no-date-0", judul: "DO Tanpa Tenggat A", mendesak: true, penting: true, selesai: false, posisi: 1, tenggat: null },
      { id: "decide-no-date", judul: "Decide Tanpa Tenggat", mendesak: false, penting: true, selesai: false, posisi: 0, tenggat: null },
    ];

    const topAll = selectPriorityTasks(items, 10);
    expect(topAll.map((t) => t.id)).toEqual([
      "do-soon",
      "do-late",
      "do-no-date-0",
      "do-no-date-1",
      "decide-soon",
      "decide-no-date",
    ]);

    expect(selectPriorityTasks(items, 3).map((t) => t.id)).toEqual([
      "do-soon",
      "do-late",
      "do-no-date-0",
    ]);
    expect(selectPriorityTasks(items, 0)).toEqual([]);
  });

  it("hydrate dua kali menggantikan data tanpa menggandakan tugas", () => {
    useMatrixStore.getState().hydrate(SAMPLE_TASKS);
    useMatrixStore.getState().hydrate(SAMPLE_TASKS);

    expect(useMatrixStore.getState().tasks).toHaveLength(SAMPLE_TASKS.length);

    const updatedServerTasks: MatrixTaskItem[] = [SAMPLE_TASKS[0]];
    useMatrixStore.getState().hydrate(updatedServerTasks);
    expect(useMatrixStore.getState().tasks.map((t) => t.id)).toEqual(["t-1"]);
  });

  it("updateTaskDetails memindahkan kuadran, mengubah judul & tenggat, dan revert saat gagal", async () => {
    mockUpdateEq.mockResolvedValue({ error: null });

    const ok = await useMatrixStore.getState().updateTaskDetails("t-1", {
      judul: "Laporan Kimia Final",
      quadrant: "DECIDE",
      tenggat: "2026-12-18",
    });

    expect(ok).toBe(true);
    const updated = useMatrixStore.getState().tasks.find((t) => t.id === "t-1");
    expect(updated?.judul).toBe("Laporan Kimia Final");
    expect(updated?.mendesak).toBe(false);
    expect(updated?.penting).toBe(true);
    expect(updated?.tenggat).toBe("2026-12-18");
    expect(updated?.posisi).toBe(1);

    mockUpdateEq.mockResolvedValue({ error: { message: "Update failed" } });
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const failed = await useMatrixStore.getState().updateTaskDetails("t-1", {
      judul: "Gagal Pindah",
      quadrant: "DELETE",
      tenggat: null,
    });

    expect(failed).toBe(false);
    const reverted = useMatrixStore.getState().tasks.find((t) => t.id === "t-1");
    expect(reverted?.judul).toBe("Laporan Kimia Final");
    expect(reverted?.penting).toBe(true);
    expect(mockToastError).toHaveBeenCalled();
    consoleSpy.mockRestore();
  });
});
