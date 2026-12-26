import { beforeEach, describe, expect, it, vi } from "vitest";
import { submitManualMatrixTask } from "@/components/matrix/manual-task-form";
import { MAX_TASK_TITLE_LENGTH } from "@/lib/schemas/matrix";
import { useMatrixStore } from "@/lib/stores/matrix-store";
import { useTaskDraftStore } from "@/lib/stores/task-draft-store";

const mockToastSuccess = vi.fn();
const mockToastError = vi.fn();

vi.mock("sonner", () => ({
  toast: {
    success: (...args: unknown[]) => mockToastSuccess(...args),
    error: (...args: unknown[]) => mockToastError(...args),
    info: vi.fn(),
  },
}));

const mockInsert = vi.fn();

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    from: (table: string) => ({
      insert: (payload: unknown) => mockInsert(table, payload),
    }),
  }),
}));

describe("Matrix natural composer & manual task form", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.unstubAllGlobals();
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-test-key";

    useMatrixStore.setState({
      tasks: [],
      inputText: "",
      selectedQuadrant: "DO",
      selectedDeadline: "",
      searchQuery: "",
      statusFilter: "all",
      isRecording: false,
      recentTaskIds: [],
    });

    useTaskDraftStore.setState({
      status: "idle",
      draftTasks: [],
      idempotencyKey: null,
      issues: {},
      suggestions: {},
      parseSource: null,
      focusedDraftId: null,
      abortController: null,
    });
  });

  it("Susun di composer /matrix memanggil parseTasksFromText dan tidak memanggil addTask langsung", async () => {
    const addTaskSpy = vi.spyOn(useMatrixStore.getState(), "addTask");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValueOnce({ ok: false, status: 404 })
    );

    const ok = await useTaskDraftStore
      .getState()
      .parseTextToDrafts(
        "Besok kuliah jam 8, lalu kerjakan laporan praktikum"
      );

    expect(ok).toBe(true);
    expect(addTaskSpy).not.toHaveBeenCalled();
    expect(useTaskDraftStore.getState().draftTasks.length).toBeGreaterThanOrEqual(
      2
    );
    expect(useMatrixStore.getState().tasks).toHaveLength(0);
  });

  it("form manual menolak judul kosong dan > 150 karakter", async () => {
    const emptyOk = await submitManualMatrixTask("user-1", {
      judul: "   ",
      quadrant: "DO",
      deadline: null,
    });
    expect(emptyOk).toBe(false);

    const longOk = await submitManualMatrixTask("user-1", {
      judul: "a".repeat(MAX_TASK_TITLE_LENGTH + 1),
      quadrant: "DO",
      deadline: null,
    });
    expect(longOk).toBe(false);
    expect(mockInsert).not.toHaveBeenCalled();
  });

  it("form manual sukses memanggil addTask, menyorot tugas baru, dan gagal mengembalikan false", async () => {
    mockInsert.mockResolvedValueOnce({ error: null });

    const ok = await submitManualMatrixTask("user-1", {
      judul: "Latihan Soal Kalkulus",
      quadrant: "DECIDE",
      deadline: "2099-12-15",
    });

    expect(ok).toBe(true);
    expect(useMatrixStore.getState().tasks).toHaveLength(1);
    expect(useMatrixStore.getState().recentTaskIds).toHaveLength(1);
    expect(mockToastSuccess).toHaveBeenCalledWith("Tugas ditambahkan");

    const blockedPast = await submitManualMatrixTask("user-1", {
      judul: "Tugas Tenggat Lampau",
      quadrant: "DO",
      deadline: "2020-05-01",
    });
    expect(blockedPast).toBe(false);

    mockInsert.mockResolvedValueOnce({ error: null });
    const confirmedPast = await submitManualMatrixTask("user-1", {
      judul: "Tugas Tenggat Lampau",
      quadrant: "DO",
      deadline: "2020-05-01",
      confirmPastDeadline: true,
    });
    expect(confirmedPast).toBe(true);

    mockInsert.mockResolvedValueOnce({ error: { message: "Insert failed" } });
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const failed = await submitManualMatrixTask("user-1", {
      judul: "Tugas Gagal",
      quadrant: "DO",
      deadline: null,
    });

    expect(failed).toBe(false);
    expect(useMatrixStore.getState().tasks).toHaveLength(2);
    consoleSpy.mockRestore();
  });
});
