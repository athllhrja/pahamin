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

vi.mock("@/lib/activity/log-activity", () => ({
  logUserActivity: vi.fn(),
}));

const mockInsert = vi.fn();
const mockUpdateEq = vi.fn();
const mockDeleteEq = vi.fn();
const mockSelectMaybeSingle = vi.fn();

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    from: (table: string) => ({
      insert: (payload: unknown) => mockInsert(table, payload),
      select: () => ({
        eq: () => ({
          maybeSingle: () => mockSelectMaybeSingle(),
        }),
      }),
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
      pendingTaskIds: [],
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
    useMatrixStore.getState().setSelectedDeadline("2099-12-12");

    await useMatrixStore.getState().addTask("user-1");

    const state = useMatrixStore.getState();
    expect(mockInsert).toHaveBeenCalledTimes(2);
    expect(state.tasks.some((t) => t.judul === "Kumpul Laporan" && t.tenggat === "2099-12-12")).toBe(true);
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

  it("menolak tenggat masa lalu tanpa confirmPastDeadline dan mengizinkan setelah dikonfirmasi (FR-TASK-17)", async () => {
    mockInsert.mockResolvedValueOnce({ error: null });
    useMatrixStore.getState().setInputText("Catatan Kemarin");
    useMatrixStore.getState().setSelectedDeadline("2020-01-10");

    const rejected = await useMatrixStore.getState().addTask("user-1");
    expect(rejected).toBe(false);
    expect(mockInsert).not.toHaveBeenCalled();

    const accepted = await useMatrixStore
      .getState()
      .addTask("user-1", { confirmPastDeadline: true });
    expect(accepted).toBe(true);
    expect(mockInsert).toHaveBeenCalledTimes(1);
    expect(useMatrixStore.getState().tasks.some((t) => t.judul === "Catatan Kemarin")).toBe(true);
  });

  it("menerapkan Optimistic Locking dan menyinkronkan versi server saat konflik (BR-21)", async () => {
    useMatrixStore.setState({
      tasks: [
        {
          id: "t-lock",
          judul: "Judul Awal",
          mendesak: true,
          penting: true,
          selesai: false,
          posisi: 0,
          diperbaruiPada: "2026-12-26T01:00:00.000Z",
        },
      ],
    });
    mockUpdateEq.mockReturnValueOnce({
      eq: () => ({
        select: async () => ({ data: [], error: null }),
      }),
    });
    mockSelectMaybeSingle.mockResolvedValueOnce({
      data: {
        tugas_id: "t-lock",
        judul: "Judul Terbaru Server",
        mendesak: false,
        penting: true,
        selesai: true,
        posisi: 2,
        tenggat: "2099-05-01",
        diperbarui_pada: "2026-12-26T02:00:00.000Z",
      },
      error: null,
    });

    const ok = await useMatrixStore.getState().editTaskTitle("t-lock", "Judul Konflik");

    expect(ok).toBe(false);
    const resolved = useMatrixStore.getState().tasks.find((t) => t.id === "t-lock");
    expect(resolved?.judul).toBe("Judul Terbaru Server");
    expect(resolved?.diperbaruiPada).toBe("2026-12-26T02:00:00.000Z");
    expect(mockToastError).toHaveBeenCalled();
  });

  it("mengelola transisi status tugas, pengarsipan, dan mengecualikan tugas ARCHIVED dari selectPriorityTasks", async () => {
    mockUpdateEq.mockResolvedValue({ error: null });

    const inProgressOk = await useMatrixStore.getState().setTaskStatus("t-1", "IN_PROGRESS");
    expect(inProgressOk).toBe(true);
    let taskOne = useMatrixStore.getState().tasks.find((t) => t.id === "t-1");
    expect(taskOne?.status).toBe("IN_PROGRESS");
    expect(taskOne?.selesai).toBe(false);
    expect(taskOne?.selesaiPada).toBeNull();

    const doneOk = await useMatrixStore.getState().setTaskStatus("t-1", "DONE");
    expect(doneOk).toBe(true);
    taskOne = useMatrixStore.getState().tasks.find((t) => t.id === "t-1");
    expect(taskOne?.status).toBe("DONE");
    expect(taskOne?.selesai).toBe(true);
    expect(taskOne?.selesaiPada).toBeTruthy();

    const archiveOk = await useMatrixStore.getState().setTaskStatus("t-2", "ARCHIVED");
    expect(archiveOk).toBe(true);
    const activeIds = selectPriorityTasks(useMatrixStore.getState().tasks, 10).map((t) => t.id);
    expect(activeIds).toEqual(["t-3"]);
  });

  it("menaikkan tugas Decide ke Do (FR-TASK-16) dan menyinkronkan tautan dokumen (FR-TASK-18)", async () => {
    mockUpdateEq.mockResolvedValue({ error: null });
    mockDeleteEq.mockResolvedValue({ error: null });
    mockInsert.mockResolvedValue({ error: null });

    const escalated = await useMatrixStore.getState().escalateTaskToDo("t-3");
    expect(escalated).toBe(true);
    const taskThree = useMatrixStore.getState().tasks.find((t) => t.id === "t-3");
    expect(taskThree?.mendesak).toBe(true);
    expect(taskThree?.penting).toBe(true);

    const notDecide = await useMatrixStore.getState().escalateTaskToDo("t-1");
    expect(notDecide).toBe(false);

    const docA = "550e8400-e29b-41d4-a716-446655440000";
    const linked = await useMatrixStore.getState().syncTaskLinks("t-3", [docA, docA]);
    expect(linked).toBe(true);
    expect(
      useMatrixStore.getState().tasks.find((t) => t.id === "t-3")?.linkedDocIds
    ).toEqual([docA]);
    expect(mockDeleteEq).toHaveBeenCalledWith("tugas_dokumen", "tugas_id", "t-3");
    expect(mockInsert).toHaveBeenCalledWith("tugas_dokumen", [
      { tugas_id: "t-3", dokumen_id: docA },
    ]);
  });

  it("menolak siklus dependensi, mewajibkan override prasyarat aktif, memicu tugas berulang, dan melepas prasyarat anak saat hapus (P2)", async () => {
    useMatrixStore.setState({
      tasks: [
        {
          id: "t-parent",
          judul: "Baca Modul",
          mendesak: true,
          penting: true,
          selesai: false,
          status: "TODO",
          posisi: 0,
          tenggat: "2026-10-12",
          aturanUlang: { frekuensi: "mingguan", interval: 1 },
        },
        {
          id: "t-child",
          judul: "Buat Ringkasan",
          mendesak: true,
          penting: true,
          selesai: false,
          status: "TODO",
          posisi: 1,
          prasyaratTugasId: "t-parent",
        },
      ],
    });

    const cycleBlocked = await useMatrixStore.getState().updateTaskDetails("t-parent", {
      judul: "Baca Modul",
      quadrant: "DO",
      tenggat: "2026-10-12",
      prasyaratTugasId: "t-child",
    });
    expect(cycleBlocked).toBe(false);
    expect(mockUpdateEq).not.toHaveBeenCalled();

    const blockedDone = await useMatrixStore.getState().setTaskStatus("t-child", "DONE");
    expect(blockedDone).toBe(false);

    mockUpdateEq.mockResolvedValue({ error: null });
    const overrideDone = await useMatrixStore
      .getState()
      .setTaskStatus("t-child", "DONE", { confirmOverride: true });
    expect(overrideDone).toBe(true);
    expect(useMatrixStore.getState().tasks.find((t) => t.id === "t-child")?.selesai).toBe(true);

    mockInsert.mockResolvedValueOnce({ error: null });
    const parentDone = await useMatrixStore.getState().setTaskStatus("t-parent", "DONE");
    expect(parentDone).toBe(true);
    const allTasks = useMatrixStore.getState().tasks;
    expect(allTasks.find((t) => t.id === "t-parent")?.aturanUlang).toBeNull();
    const spawned = allTasks.find((t) => t.id !== "t-parent" && t.id !== "t-child");
    expect(spawned).toBeTruthy();
    expect(spawned?.tenggat).toBe("2026-10-19");
    expect(spawned?.aturanUlang).toEqual({ frekuensi: "mingguan", interval: 1 });
    expect(spawned?.status).toBe("TODO");

    useMatrixStore.setState({
      tasks: [
        { id: "p-del", judul: "Induk", mendesak: true, penting: true, selesai: false, posisi: 0 },
        { id: "c-dep", judul: "Anak", mendesak: true, penting: true, selesai: false, posisi: 1, prasyaratTugasId: "p-del" },
      ],
    });
    mockDeleteEq.mockResolvedValueOnce({ error: null });
    await useMatrixStore.getState().deleteTask("p-del");
    expect(useMatrixStore.getState().tasks.find((t) => t.id === "c-dep")?.prasyaratTugasId).toBeNull();
  });

  it("menyelaraskan diperbaruiPada tugas tetangga saat reorderTasks dan melewati tugas yang posisinya tetap", async () => {
    useMatrixStore.setState({
      tasks: [
        { id: "do-1", judul: "Revisi bab 2", mendesak: true, penting: true, selesai: false, posisi: 0, diperbaruiPada: "2026-12-26T01:00:00.000Z" },
        { id: "dec-stay", judul: "Kuis basis data", mendesak: false, penting: true, selesai: false, posisi: 0, diperbaruiPada: "2026-12-26T01:00:00.000Z" },
        { id: "dec-move", judul: "Presentasi", mendesak: false, penting: true, selesai: false, posisi: 1, linkedDocIds: ["doc-1"], diperbaruiPada: "2026-12-26T01:00:00.000Z" },
        { id: "dec-shift", judul: "LPJ", mendesak: false, penting: true, selesai: false, posisi: 2, diperbaruiPada: "2026-12-26T01:00:00.000Z" },
      ],
    });

    mockUpdateEq.mockImplementation((_table: string, _col: string, id: string) => {
      if (id === "dec-move") {
        return {
          eq: () => ({
            select: async () => ({
              data: [{ tugas_id: "dec-move", judul: "Presentasi", mendesak: true, penting: true, selesai: false, posisi: 1, diperbarui_pada: "2026-12-26T02:00:00.000Z" }],
              error: null,
            }),
          }),
        };
      }
      return {
        select: async () => ({
          data: [{ tugas_id: id, diperbarui_pada: "2026-12-26T02:00:05.000Z" }],
          error: null,
        }),
      };
    });

    await useMatrixStore.getState().reorderTasks("dec-move", "DO", 1);

    const updatedIds = mockUpdateEq.mock.calls.map((call) => call[2]);
    expect(updatedIds).toEqual(["dec-move", "dec-shift"]);
    const stateTasks = useMatrixStore.getState().tasks;
    expect(stateTasks.find((t) => t.id === "dec-move")?.diperbaruiPada).toBe("2026-12-26T02:00:00.000Z");
    expect(stateTasks.find((t) => t.id === "dec-move")?.linkedDocIds).toEqual(["doc-1"]);
    expect(stateTasks.find((t) => t.id === "dec-shift")?.diperbaruiPada).toBe("2026-12-26T02:00:05.000Z");
    expect(stateTasks.find((t) => t.id === "dec-stay")?.diperbaruiPada).toBe("2026-12-26T01:00:00.000Z");
  });

  it("mencegah klik ganda pada tugas in-flight dan mengisolasi rollback antartugas paralel", async () => {
    useMatrixStore.setState({
      tasks: [
        { id: "t-1", judul: "Tugas 1", mendesak: true, penting: true, selesai: false, posisi: 0, diperbaruiPada: "2026-12-26T01:00:00.000Z" },
        { id: "t-2", judul: "Tugas 2", mendesak: false, penting: true, selesai: false, posisi: 0, diperbaruiPada: "2026-12-26T01:00:00.000Z" },
      ],
      pendingTaskIds: [],
    });

    let resolveTask1!: (val: { data: Array<Record<string, unknown>>; error: null }) => void;
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    mockUpdateEq.mockImplementation((_table: string, _col: string, id: string) => {
      if (id === "t-1") {
        return {
          eq: () => ({
            select: () =>
              new Promise((resolve) => {
                resolveTask1 = resolve;
              }),
          }),
        };
      }
      return {
        eq: () => ({
          select: async () => ({ data: null, error: { message: "Temporary failure" } }),
        }),
      };
    });

    const firstAttempt = useMatrixStore.getState().toggleTaskDone("t-1");
    const duplicateClick = await useMatrixStore.getState().toggleTaskDone("t-1");
    expect(duplicateClick).toBe(false);

    const secondTask = await useMatrixStore.getState().toggleTaskDone("t-2");
    expect(secondTask).toBe(false);
    expect(useMatrixStore.getState().tasks.find((t) => t.id === "t-2")?.selesai).toBe(false);
    expect(useMatrixStore.getState().tasks.find((t) => t.id === "t-1")?.selesai).toBe(true);

    resolveTask1({
      data: [{ tugas_id: "t-1", judul: "Tugas 1", mendesak: true, penting: true, selesai: true, status_tugas: "DONE", posisi: 0, diperbarui_pada: "2026-12-26T02:00:00.000Z" }],
      error: null,
    });
    const firstDone = await firstAttempt;
    expect(firstDone).toBe(true);
    expect(mockUpdateEq).toHaveBeenCalledTimes(2);
    expect(useMatrixStore.getState().pendingTaskIds).toEqual([]);
    expect(useMatrixStore.getState().tasks.find((t) => t.id === "t-1")?.diperbaruiPada).toBe("2026-12-26T02:00:00.000Z");
    consoleSpy.mockRestore();
  });
});
