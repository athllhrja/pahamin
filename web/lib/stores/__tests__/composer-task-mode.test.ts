import { beforeEach, describe, expect, it, vi } from "vitest";
import { useMatrixStore } from "@/lib/stores/matrix-store";
import { useRuangPahamStore } from "@/lib/stores/ruang-paham-store";
import { useTaskDraftStore } from "@/lib/stores/task-draft-store";
import {
  MAX_NATURAL_INPUT_LENGTH,
  TASK_EXAMPLE_PROMPTS,
  parseTasksFromText,
  parseTasksLocally,
} from "@/lib/tasks/parse-tasks";

const mockToastSuccess = vi.fn();
const mockToastError = vi.fn();
const mockToastInfo = vi.fn();

vi.mock("sonner", () => ({
  toast: {
    success: (...args: unknown[]) => mockToastSuccess(...args),
    error: (...args: unknown[]) => mockToastError(...args),
    info: (...args: unknown[]) => mockToastInfo(...args),
  },
}));

vi.mock("@/lib/activity/log-activity", () => ({
  logUserActivity: vi.fn(),
}));

const mockInsert = vi.fn();

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    from: (table: string) => ({
      insert: (payload: unknown) => mockInsert(table, payload),
    }),
  }),
}));

describe("parseTasksFromText & alur konfirmasi dua tahap", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.unstubAllGlobals();
    delete process.env.NEXT_PUBLIC_TASK_PARSER;
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-test-key";

    useRuangPahamStore.setState({
      inputText: "",
      composerMode: "task",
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
  });

  it("fallback lokal memecah kalimat contoh menjadi minimal 2 tugas", () => {
    const fixedDate = new Date(2026, 11, 11);
    const result = parseTasksLocally(TASK_EXAMPLE_PROMPTS[0], fixedDate);

    expect(result.source).toBe("local");
    expect(result.tasks.length).toBeGreaterThanOrEqual(2);
    expect(result.tasks[0]?.deadline).toBe("2026-12-12");
  });

  it("memvalidasi respons Zod /api/tasks/parse dan menolak teks > 1000 karakter", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({
        tasks: [
          {
            title: "Kumpul laporan praktikum",
            quadrant: "DO",
            deadline: "2026-12-12",
          },
        ],
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const valid = await parseTasksFromText("Besok kumpul laporan praktikum");
    expect(valid.source).toBe("ai");
    expect(valid.tasks).toHaveLength(1);

    const tooLong = "a".repeat(MAX_NATURAL_INPUT_LENGTH + 1);
    await expect(parseTasksFromText(tooLong)).rejects.toThrow("1000 karakter");
  });

  it("confirmDraft ok: memasukkan tugas dari backend tanpa memanggil addTask dan memicu redirect", async () => {
    const addTaskSpy = vi.spyOn(useMatrixStore.getState(), "addTask");
    const onNavigate = vi.fn();

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          status: "ok",
          tasks: [
            {
              clientId: "c-1",
              id: "srv-1",
              title: "Laporan Praktikum",
              quadrant: "DO",
              deadline: "2026-12-12",
              position: 0,
            },
          ],
        }),
      })
    );

    useRuangPahamStore.getState().setInputText("Besok laporan praktikum");
    useTaskDraftStore.setState({
      status: "draft",
      idempotencyKey: "idem-key-1",
      draftTasks: [
        {
          clientId: "c-1",
          title: "Laporan Praktikum",
          quadrant: "DO",
          deadline: "2026-12-12",
        },
      ],
    });

    const ok = await useTaskDraftStore
      .getState()
      .confirmDraft("user-1", onNavigate);

    expect(ok).toBe(true);
    expect(addTaskSpy).not.toHaveBeenCalled();
    expect(onNavigate).toHaveBeenCalledTimes(1);
    expect(useMatrixStore.getState().tasks.map((t) => t.id)).toEqual(["srv-1"]);
    expect(useMatrixStore.getState().recentTaskIds).toEqual(["srv-1"]);
    expect(useTaskDraftStore.getState().status).toBe("idle");
    expect(useTaskDraftStore.getState().draftTasks).toHaveLength(0);
    expect(useRuangPahamStore.getState().inputText).toBe("");
    expect(mockToastSuccess).toHaveBeenCalledWith(
      "1 tugas ditambahkan ke Matriks"
    );
  });

  it("confirmDraft needs_changes: kembali ke draft, isi issues & suggestions, dan edit menghapus issue", async () => {
    const onNavigate = vi.fn();

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          status: "needs_changes",
          issues: [
            {
              clientId: "c-1",
              field: "deadline",
              message: "Tanggal sudah lewat.",
            },
          ],
          suggestions: [
            {
              clientId: "c-1",
              quadrant: "DECIDE",
              deadline: "2026-12-20",
            },
          ],
        }),
      })
    );

    useTaskDraftStore.setState({
      status: "draft",
      idempotencyKey: "idem-key-2",
      draftTasks: [
        {
          clientId: "c-1",
          title: "Revisi Bab 2",
          quadrant: "DO",
          deadline: "2026-12-01",
        },
      ],
    });

    const ok = await useTaskDraftStore
      .getState()
      .confirmDraft("user-1", onNavigate);

    expect(ok).toBe(false);
    expect(onNavigate).not.toHaveBeenCalled();
    expect(useTaskDraftStore.getState().status).toBe("draft");
    expect(useTaskDraftStore.getState().issues["c-1"]).toEqual([
      "Tanggal sudah lewat.",
    ]);
    expect(useTaskDraftStore.getState().suggestions["c-1"]?.deadline).toBe(
      "2026-12-20"
    );
    expect(useTaskDraftStore.getState().draftTasks).toHaveLength(1);

    useTaskDraftStore.getState().applySuggestion("c-1");
    expect(useTaskDraftStore.getState().issues["c-1"]).toBeUndefined();
    expect(useTaskDraftStore.getState().draftTasks[0]?.deadline).toBe(
      "2026-12-20"
    );
    expect(useTaskDraftStore.getState().draftTasks[0]?.quadrant).toBe("DECIDE");
  });

  it("error jaringan: status kembali draft, draf utuh, dan tampil toast error", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValueOnce(new TypeError("Failed to fetch"))
    );
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    useTaskDraftStore.setState({
      status: "draft",
      idempotencyKey: "idem-key-3",
      draftTasks: [
        { clientId: "c-1", title: "Kuis Basis Data", quadrant: "DO", deadline: null },
      ],
    });

    const ok = await useTaskDraftStore
      .getState()
      .confirmDraft("user-1", vi.fn());

    expect(ok).toBe(false);
    expect(useTaskDraftStore.getState().status).toBe("draft");
    expect(useTaskDraftStore.getState().draftTasks).toHaveLength(1);
    expect(mockToastError).toHaveBeenCalledWith(
      "Gagal menghubungi server, coba lagi"
    );
    consoleSpy.mockRestore();
  });

  it("double submit diabaikan dan retry mengirim idempotencyKey yang sama", async () => {
    let resolveFirst: (val: unknown) => void = () => {};
    const fetchMock = vi
      .fn()
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveFirst = resolve;
          })
      )
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          status: "ok",
          tasks: [
            {
              clientId: "c-1",
              id: "srv-retry",
              title: "Tugas Idempotent",
              quadrant: "DO",
              deadline: null,
              position: 0,
            },
          ],
        }),
      });
    vi.stubGlobal("fetch", fetchMock);
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    useTaskDraftStore.setState({
      status: "draft",
      idempotencyKey: "same-idem-key",
      draftTasks: [
        { clientId: "c-1", title: "Tugas Idempotent", quadrant: "DO", deadline: null },
      ],
    });

    const firstCall = useTaskDraftStore
      .getState()
      .confirmDraft("user-1", vi.fn());
    const secondCall = await useTaskDraftStore
      .getState()
      .confirmDraft("user-1", vi.fn());

    expect(secondCall).toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    resolveFirst({ ok: false, status: 500, json: async () => ({}) });
    await firstCall;

    await useTaskDraftStore.getState().confirmDraft("user-1", vi.fn());
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const firstBody = JSON.parse(
      String((fetchMock.mock.calls[0]?.[1] as RequestInit).body)
    ) as { idempotencyKey: string };
    const secondBody = JSON.parse(
      String((fetchMock.mock.calls[1]?.[1] as RequestInit).body)
    ) as { idempotencyKey: string };
    expect(firstBody.idempotencyKey).toBe("same-idem-key");
    expect(secondBody.idempotencyKey).toBe("same-idem-key");
    consoleSpy.mockRestore();
  });

  it("dedupe Realtime vs response backend tidak menghasilkan tugas ganda", () => {
    useMatrixStore.getState().mergeConfirmedTasks([
      {
        id: "srv-99",
        judul: "Tugas Backend",
        mendesak: true,
        penting: true,
        selesai: false,
        posisi: 0,
        tenggat: null,
      },
    ]);

    useMatrixStore.getState().applyRealtimeUpsert({
      id: "srv-99",
      judul: "Tugas Backend",
      mendesak: true,
      penting: true,
      selesai: false,
      posisi: 0,
      tenggat: null,
    });

    expect(useMatrixStore.getState().tasks).toHaveLength(1);
  });

  it("fallback lokal: saat endpoint 404 menjalankan addTask per item dan memicu redirect", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValueOnce({ ok: false, status: 404 })
    );
    mockInsert.mockResolvedValue({ error: null });
    const onNavigate = vi.fn();

    useTaskDraftStore.setState({
      status: "draft",
      idempotencyKey: "idem-local",
      parseSource: "local",
      draftTasks: [
        { clientId: "c-1", title: "Tugas Lokal A", quadrant: "DO", deadline: null },
        { clientId: "c-2", title: "Tugas Lokal B", quadrant: "DECIDE", deadline: null },
      ],
    });

    const ok = await useTaskDraftStore
      .getState()
      .confirmDraft("user-1", onNavigate);

    expect(ok).toBe(true);
    expect(mockInsert).toHaveBeenCalledTimes(2);
    expect(useMatrixStore.getState().tasks).toHaveLength(2);
    expect(onNavigate).toHaveBeenCalledTimes(1);
    expect(useTaskDraftStore.getState().status).toBe("idle");
  });
});
