import { beforeEach, describe, expect, it, vi } from "vitest";
import { useMatrixStore } from "@/lib/stores/matrix-store";
import { useRuangPahamStore } from "@/lib/stores/ruang-paham-store";
import { useTaskDraftStore } from "@/lib/stores/task-draft-store";
import {
  MAX_NATURAL_INPUT_LENGTH,
  PARSE_TIMEOUT_MS,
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
const mockDeleteEq = vi.fn();
const mockSelectMaybeSingle = vi.fn();

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    from: (table: string) => ({
      insert: (payload: unknown) => mockInsert(table, payload),
      delete: () => ({
        eq: (column: string, value: string) =>
          mockDeleteEq(table, column, value),
      }),
      select: (columns: string) => ({
        eq: (firstCol: string, firstVal: string) => ({
          eq: (secondCol: string, secondVal: string) => ({
            maybeSingle: () =>
              mockSelectMaybeSingle(table, columns, {
                [firstCol]: firstVal,
                [secondCol]: secondVal,
              }),
          }),
        }),
      }),
    }),
  }),
}));

describe("parseTasksFromText & alur konfirmasi resmi Next.js -> Supabase", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.unstubAllGlobals();
    vi.useRealTimers();
    delete process.env.NEXT_PUBLIC_TASK_PARSER;
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-test-key";
    mockDeleteEq.mockResolvedValue({ error: null });
    mockSelectMaybeSingle.mockResolvedValue({ data: null, error: null });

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
      sourceDocId: null,
      sourceMatkulId: null,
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

  it("parseTasksFromText fallback ke mode lokal pada 404, 501, 503, TypeError, dan env local", async () => {
    for (const status of [404, 501, 503]) {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValueOnce({ ok: false, status })
      );
      const result = await parseTasksFromText(
        "Besok kuliah jam 8, lalu kerjakan laporan"
      );
      expect(result.source).toBe("local");
      expect(result.tasks.length).toBeGreaterThanOrEqual(2);
    }

    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValueOnce(new TypeError("Failed to fetch"))
    );
    const networkFallback = await parseTasksFromText(
      "Besok kuliah jam 8, lalu kerjakan laporan"
    );
    expect(networkFallback.source).toBe("local");

    process.env.NEXT_PUBLIC_TASK_PARSER = "local";
    const envFetch = vi.fn();
    vi.stubGlobal("fetch", envFetch);
    const envFallback = await parseTasksFromText("Revisi bab 2 skripsi");
    expect(envFallback.source).toBe("local");
    expect(envFetch).not.toHaveBeenCalled();
  });

  it("parseTasksFromText timeout 20 detik melempar galat tanpa jatuh ke mode lokal", async () => {
    vi.useFakeTimers();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation(
        (_url: unknown, init?: RequestInit) =>
          new Promise((_resolve, reject) => {
            init?.signal?.addEventListener("abort", () => {
              reject(new DOMException("Aborted", "AbortError"));
            });
          })
      )
    );

    const pending = parseTasksFromText("Kerjakan laporan praktikum");
    const assertion = expect(pending).rejects.toThrow(
      "Gagal menyusun tugas, coba lagi"
    );
    await vi.advanceTimersByTimeAsync(PARSE_TIMEOUT_MS);
    await assertion;
  });

  it("cancelParsing membatalkan fetch in-flight tanpa jatuh ke mode lokal", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation(
        (_url: unknown, init?: RequestInit) =>
          new Promise((_resolve, reject) => {
            init?.signal?.addEventListener("abort", () => {
              reject(new DOMException("Aborted", "AbortError"));
            });
          })
      )
    );

    const parsePromise = useTaskDraftStore
      .getState()
      .parseTextToDrafts("Besok kuliah dan kerjakan laporan");
    expect(useTaskDraftStore.getState().status).toBe("parsing");

    useTaskDraftStore.getState().cancelParsing();
    const ok = await parsePromise;

    expect(ok).toBe(false);
    expect(useTaskDraftStore.getState().status).toBe("idle");
    expect(useTaskDraftStore.getState().draftTasks).toHaveLength(0);
    expect(mockToastInfo).toHaveBeenCalledWith("Penyusunan tugas dibatalkan.");
  });

  it("confirmDraft menyimpan langsung ke Supabase tanpa memanggil fetch /api/tasks/confirm", async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    mockInsert.mockResolvedValue({ error: null });
    const onNavigate = vi.fn();

    useRuangPahamStore.getState().setInputText("Besok laporan praktikum");
    useTaskDraftStore.setState({
      status: "draft",
      idempotencyKey: "idem-direct-1",
      parseSource: "ai",
      sourceDocId: "doc-1",
      sourceMatkulId: "mk-1",
      draftTasks: [
        {
          clientId: "11111111-1111-4111-8111-111111111111",
          title: "  Laporan Praktikum  ",
          quadrant: "DO",
          deadline: "2099-12-12",
        },
        {
          clientId: "22222222-2222-4222-8222-222222222222",
          title: "Review Catatan",
          quadrant: "DECIDE",
          deadline: null,
        },
      ],
    });

    const ok = await useTaskDraftStore
      .getState()
      .confirmDraft("user-1", onNavigate);

    expect(ok).toBe(true);
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(mockInsert).toHaveBeenCalledWith(
      "tugas",
      expect.objectContaining({
        tugas_id: "11111111-1111-4111-8111-111111111111",
        judul: "Laporan Praktikum",
        matkul_id: "mk-1",
      })
    );
    expect(mockInsert).toHaveBeenCalledWith(
      "tugas_dokumen",
      [{ tugas_id: "11111111-1111-4111-8111-111111111111", dokumen_id: "doc-1" }]
    );
    expect(useMatrixStore.getState().tasks.map((t) => t.id)).toEqual([
      "11111111-1111-4111-8111-111111111111",
      "22222222-2222-4222-8222-222222222222",
    ]);
    expect(useMatrixStore.getState().recentTaskIds).toEqual([
      "11111111-1111-4111-8111-111111111111",
      "22222222-2222-4222-8222-222222222222",
    ]);
    expect(useTaskDraftStore.getState().status).toBe("idle");
    expect(useTaskDraftStore.getState().draftTasks).toHaveLength(0);
    expect(useRuangPahamStore.getState().inputText).toBe("");
    expect(onNavigate).toHaveBeenCalledTimes(1);
    expect(mockToastSuccess).toHaveBeenCalledWith(
      "2 tugas ditambahkan ke Matriks"
    );
  });

  it("validasi lokal mengisi issues saat judul tidak valid dan applySuggestion memperbaiki draf", async () => {
    useTaskDraftStore.setState({
      status: "draft",
      idempotencyKey: "idem-val-1",
      draftTasks: [
        {
          clientId: "c-invalid",
          title: "   ",
          quadrant: "DO",
          deadline: "2099-12-01",
        },
      ],
      suggestions: {
        "c-invalid": {
          clientId: "c-invalid",
          quadrant: "DECIDE",
          deadline: "2099-12-20",
        },
      },
    });

    const ok = await useTaskDraftStore
      .getState()
      .confirmDraft("user-1", vi.fn());

    expect(ok).toBe(false);
    expect(mockInsert).not.toHaveBeenCalled();
    expect(useTaskDraftStore.getState().issues["c-invalid"]?.length).toBeGreaterThan(0);
    expect(useTaskDraftStore.getState().focusedDraftId).toBe("c-invalid");

    useTaskDraftStore.getState().applySuggestion("c-invalid");
    expect(useTaskDraftStore.getState().issues["c-invalid"]).toBeUndefined();
    expect(useTaskDraftStore.getState().draftTasks[0]?.quadrant).toBe("DECIDE");
    expect(useTaskDraftStore.getState().draftTasks[0]?.deadline).toBe("2099-12-20");
  });

  it("partial failure: item sukses tetap tersimpan & ditautkan ke sourceDocId, draftTasks menyisakan failedItems", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    mockInsert.mockImplementation((table: string, payload: unknown) => {
      if (
        table === "tugas" &&
        typeof payload === "object" &&
        payload !== null &&
        "tugas_id" in payload &&
        (payload as { tugas_id: string }).tugas_id === "c-2"
      ) {
        return Promise.resolve({ error: { message: "Insert failed" } });
      }
      return Promise.resolve({ error: null });
    });
    const onNavigate = vi.fn();

    useTaskDraftStore.setState({
      status: "draft",
      idempotencyKey: "idem-partial",
      sourceDocId: "doc-9",
      draftTasks: [
        { clientId: "c-1", title: "Tugas 1", quadrant: "DO", deadline: null },
        { clientId: "c-2", title: "Tugas 2", quadrant: "DECIDE", deadline: null },
        { clientId: "c-3", title: "Tugas 3", quadrant: "DELEGATE", deadline: null },
      ],
    });

    const ok = await useTaskDraftStore
      .getState()
      .confirmDraft("user-1", onNavigate);

    expect(ok).toBe(false);
    expect(onNavigate).not.toHaveBeenCalled();
    expect(useMatrixStore.getState().tasks.map((t) => t.id)).toEqual([
      "c-1",
      "c-3",
    ]);
    expect(useTaskDraftStore.getState().status).toBe("draft");
    expect(useTaskDraftStore.getState().draftTasks.map((d) => d.clientId)).toEqual([
      "c-2",
    ]);
    expect(mockInsert).toHaveBeenCalledWith("tugas_dokumen", [
      { tugas_id: "c-1", dokumen_id: "doc-9" },
    ]);
    expect(mockInsert).toHaveBeenCalledWith("tugas_dokumen", [
      { tugas_id: "c-3", dokumen_id: "doc-9" },
    ]);
    expect(mockToastError).toHaveBeenCalledWith(
      "1 dari 3 tugas gagal disimpan."
    );
    consoleSpy.mockRestore();
  });

  it("kegagalan total: 0 tugas tersimpan dan seluruh draftTasks tetap utuh di status draft", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    mockInsert.mockResolvedValue({ error: { message: "DB unavailable" } });
    const onNavigate = vi.fn();

    useTaskDraftStore.setState({
      status: "draft",
      idempotencyKey: "idem-fail-all",
      draftTasks: [
        { clientId: "c-1", title: "Tugas A", quadrant: "DO", deadline: null },
        { clientId: "c-2", title: "Tugas B", quadrant: "DECIDE", deadline: null },
      ],
    });

    const ok = await useTaskDraftStore
      .getState()
      .confirmDraft("user-1", onNavigate);

    expect(ok).toBe(false);
    expect(onNavigate).not.toHaveBeenCalled();
    expect(useMatrixStore.getState().tasks).toHaveLength(0);
    expect(useTaskDraftStore.getState().status).toBe("draft");
    expect(useTaskDraftStore.getState().draftTasks).toHaveLength(2);
    expect(mockToastError).toHaveBeenCalledWith(
      "2 dari 2 tugas gagal disimpan."
    );
    consoleSpy.mockRestore();
  });

  it("kegagalan syncTaskLinks melaporkan notifikasi galat eksplisit dan tidak gagal diam-diam", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    mockInsert.mockImplementation((table: string) => {
      if (table === "tugas_dokumen") {
        return Promise.resolve({ error: { message: "Link insert failed" } });
      }
      return Promise.resolve({ error: null });
    });
    const onNavigate = vi.fn();

    useTaskDraftStore.setState({
      status: "draft",
      idempotencyKey: "idem-link-fail",
      sourceDocId: "doc-err",
      draftTasks: [
        { clientId: "c-1", title: "Tugas Berdokumen", quadrant: "DO", deadline: null },
      ],
    });

    const ok = await useTaskDraftStore
      .getState()
      .confirmDraft("user-1", onNavigate);

    expect(ok).toBe(true);
    expect(onNavigate).toHaveBeenCalledTimes(1);
    expect(mockToastSuccess).not.toHaveBeenCalled();
    expect(mockToastError).toHaveBeenCalledWith(
      "1 tugas tersimpan, tetapi 1 tautan dokumen gagal disinkronkan."
    );
    consoleSpy.mockRestore();
  });

  it("eksepsi tak terduga di confirmDraft mempertahankan item belum tersimpan dan tampilkan toast galat", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const addTaskSpy = vi
      .spyOn(useMatrixStore.getState(), "addTask")
      .mockRejectedValueOnce(new Error("Unexpected crash"));

    useTaskDraftStore.setState({
      status: "draft",
      idempotencyKey: "idem-catch",
      draftTasks: [
        { clientId: "c-1", title: "Tugas Crash", quadrant: "DO", deadline: null },
      ],
    });

    const ok = await useTaskDraftStore
      .getState()
      .confirmDraft("user-1", vi.fn());

    expect(ok).toBe(false);
    expect(useTaskDraftStore.getState().status).toBe("draft");
    expect(useTaskDraftStore.getState().draftTasks).toHaveLength(1);
    expect(mockToastError).toHaveBeenCalledWith(
      "Gagal menyimpan tugas, coba lagi"
    );
    addTaskSpy.mockRestore();
    consoleSpy.mockRestore();
  });

  it("cancelConfirming saat loop simpan berjalan menghentikan iterasi berikutnya dan menahan eksekusi konkuren", async () => {
    let resolveFirstInsert: (value: { error: null }) => void = () => {};
    mockInsert.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveFirstInsert = resolve;
        })
    );
    const onNavigate = vi.fn();

    useTaskDraftStore.setState({
      status: "draft",
      idempotencyKey: "idem-cancel",
      draftTasks: [
        { clientId: "c-1", title: "Tugas Pertama", quadrant: "DO", deadline: null },
        { clientId: "c-2", title: "Tugas Kedua", quadrant: "DECIDE", deadline: null },
      ],
    });

    const firstConfirm = useTaskDraftStore
      .getState()
      .confirmDraft("user-1", onNavigate);

    useTaskDraftStore.getState().cancelConfirming();
    expect(useTaskDraftStore.getState().status).toBe("confirming");

    const concurrentAttempt = await useTaskDraftStore
      .getState()
      .confirmDraft("user-1", onNavigate);
    expect(concurrentAttempt).toBe(false);

    resolveFirstInsert({ error: null });
    const firstResult = await firstConfirm;

    expect(firstResult).toBe(false);
    expect(mockInsert).toHaveBeenCalledTimes(1);
    expect(onNavigate).not.toHaveBeenCalled();
    expect(useMatrixStore.getState().tasks.map((t) => t.id)).toEqual(["c-1"]);
    expect(useTaskDraftStore.getState().status).toBe("draft");
    expect(useTaskDraftStore.getState().draftTasks.map((d) => d.clientId)).toEqual([
      "c-2",
    ]);
    expect(mockToastInfo).toHaveBeenCalledWith("Konfirmasi tugas dihentikan.");
  });

  it("retry manual pasca-partial failure dan 23505 positif milik user dengan atribut cocok menyinkronkan diperbaruiPada tanpa duplikasi", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    mockInsert
      .mockResolvedValueOnce({ error: null })
      .mockResolvedValueOnce({ error: { message: "Temporary DB error" } })
      .mockResolvedValueOnce({ error: { code: "23505", message: "duplicate key" } });
    mockSelectMaybeSingle.mockResolvedValueOnce({
      data: {
        tugas_id: "c-2",
        judul: "Tugas Kedua",
        mendesak: false,
        penting: true,
        selesai: false,
        posisi: 0,
        tenggat: null,
        diperbarui_pada: "2026-12-30T01:23:45.000Z",
        status_tugas: "TODO",
        selesai_pada: null,
        matkul_id: null,
        prasyarat_tugas_id: null,
        estimasi_menit: null,
        aturan_ulang: null,
      },
      error: null,
    });

    const onNavigate = vi.fn();
    useTaskDraftStore.setState({
      status: "draft",
      idempotencyKey: "idem-retry-1",
      draftTasks: [
        { clientId: "c-1", title: "Tugas Pertama", quadrant: "DO", deadline: null },
        { clientId: "c-2", title: "Tugas Kedua", quadrant: "DECIDE", deadline: null },
      ],
    });

    const firstOk = await useTaskDraftStore
      .getState()
      .confirmDraft("user-1", onNavigate);
    expect(firstOk).toBe(false);
    expect(useTaskDraftStore.getState().draftTasks.map((d) => d.clientId)).toEqual([
      "c-2",
    ]);

    const retryOk = await useTaskDraftStore
      .getState()
      .confirmDraft("user-1", onNavigate);
    expect(retryOk).toBe(true);
    expect(mockInsert).toHaveBeenCalledTimes(3);
    expect(mockSelectMaybeSingle).toHaveBeenCalledWith(
      "tugas",
      expect.any(String),
      { tugas_id: "c-2", user_id: "user-1" }
    );
    expect(useMatrixStore.getState().tasks.map((t) => t.id)).toEqual([
      "c-1",
      "c-2",
    ]);
    expect(
      useMatrixStore.getState().tasks.find((t) => t.id === "c-2")?.diperbaruiPada
    ).toBe("2026-12-30T01:23:45.000Z");
    expect(useTaskDraftStore.getState().status).toBe("idle");
    expect(onNavigate).toHaveBeenCalledTimes(1);
    consoleSpy.mockRestore();
  });

  it("23505 negatif saat baris tidak ditemukan atau milik pengguna lain melakukan rollback dan mengembalikan false", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    mockInsert.mockResolvedValueOnce({
      error: { code: "23505", message: "duplicate key" },
    });
    mockSelectMaybeSingle.mockResolvedValueOnce({
      data: null,
      error: null,
    });
    const onNavigate = vi.fn();

    useTaskDraftStore.setState({
      status: "draft",
      idempotencyKey: "idem-23505-missing",
      draftTasks: [
        { clientId: "c-foreign", title: "Tugas Konflik", quadrant: "DO", deadline: null },
      ],
    });

    const ok = await useTaskDraftStore
      .getState()
      .confirmDraft("user-1", onNavigate);

    expect(ok).toBe(false);
    expect(onNavigate).not.toHaveBeenCalled();
    expect(useMatrixStore.getState().tasks).toHaveLength(0);
    expect(useTaskDraftStore.getState().status).toBe("draft");
    expect(useTaskDraftStore.getState().draftTasks.map((d) => d.clientId)).toEqual([
      "c-foreign",
    ]);
    expect(mockToastError).toHaveBeenCalledWith(
      "Gagal menambahkan tugas. Silakan coba lagi."
    );
    consoleSpy.mockRestore();
  });

  it("23505 negatif saat atribut tugas di server tidak cocok melakukan rollback dan mengembalikan false", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    mockInsert.mockResolvedValueOnce({
      error: { code: "23505", message: "duplicate key" },
    });
    mockSelectMaybeSingle.mockResolvedValueOnce({
      data: {
        tugas_id: "c-mismatch",
        judul: "Judul Berbeda di Server",
        mendesak: true,
        penting: true,
        selesai: false,
        posisi: 0,
        tenggat: null,
        diperbarui_pada: "2026-12-30T01:23:45.000Z",
        status_tugas: "TODO",
        selesai_pada: null,
        matkul_id: null,
        prasyarat_tugas_id: null,
        estimasi_menit: null,
        aturan_ulang: null,
      },
      error: null,
    });
    const onNavigate = vi.fn();

    useTaskDraftStore.setState({
      status: "draft",
      idempotencyKey: "idem-23505-mismatch",
      draftTasks: [
        { clientId: "c-mismatch", title: "Judul Lokal", quadrant: "DO", deadline: null },
      ],
    });

    const ok = await useTaskDraftStore
      .getState()
      .confirmDraft("user-1", onNavigate);

    expect(ok).toBe(false);
    expect(onNavigate).not.toHaveBeenCalled();
    expect(useMatrixStore.getState().tasks).toHaveLength(0);
    expect(useTaskDraftStore.getState().status).toBe("draft");
    expect(useTaskDraftStore.getState().draftTasks.map((d) => d.clientId)).toEqual([
      "c-mismatch",
    ]);
    consoleSpy.mockRestore();
  });

  it("clearDrafts saat insert masih in-flight tidak menghidupkan kembali draft yang sudah dibuang", async () => {
    let resolveFirstInsert: (value: { error: null }) => void = () => {};
    mockInsert.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveFirstInsert = resolve;
        })
    );
    const onNavigate = vi.fn();

    useTaskDraftStore.setState({
      status: "draft",
      idempotencyKey: "idem-clear-inflight",
      draftTasks: [
        { clientId: "c-1", title: "Tugas 1", quadrant: "DO", deadline: null },
        { clientId: "c-2", title: "Tugas 2", quadrant: "DECIDE", deadline: null },
      ],
    });

    const confirmPromise = useTaskDraftStore
      .getState()
      .confirmDraft("user-1", onNavigate);

    useTaskDraftStore.getState().clearDrafts();
    expect(useTaskDraftStore.getState().status).toBe("idle");
    expect(useTaskDraftStore.getState().draftTasks).toHaveLength(0);

    resolveFirstInsert({ error: null });
    const ok = await confirmPromise;

    expect(ok).toBe(false);
    expect(mockInsert).toHaveBeenCalledTimes(1);
    expect(onNavigate).not.toHaveBeenCalled();
    expect(useMatrixStore.getState().tasks.map((t) => t.id)).toEqual(["c-1"]);
    expect(useTaskDraftStore.getState().status).toBe("idle");
    expect(useTaskDraftStore.getState().draftTasks).toHaveLength(0);
  });

  it("cancelConfirming saat item terakhir berhasil disimpan membersihkan draft ke idle tanpa navigasi", async () => {
    let resolveOnlyInsert: (value: { error: null }) => void = () => {};
    mockInsert.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveOnlyInsert = resolve;
        })
    );
    const onNavigate = vi.fn();

    useTaskDraftStore.setState({
      status: "draft",
      idempotencyKey: "idem-cancel-last",
      draftTasks: [
        { clientId: "c-last", title: "Tugas Terakhir", quadrant: "DO", deadline: null },
      ],
    });

    const confirmPromise = useTaskDraftStore
      .getState()
      .confirmDraft("user-1", onNavigate);

    useTaskDraftStore.getState().cancelConfirming();
    expect(useTaskDraftStore.getState().status).toBe("confirming");

    resolveOnlyInsert({ error: null });
    const ok = await confirmPromise;

    expect(ok).toBe(false);
    expect(onNavigate).not.toHaveBeenCalled();
    expect(useMatrixStore.getState().tasks.map((t) => t.id)).toEqual(["c-last"]);
    expect(useTaskDraftStore.getState().status).toBe("idle");
    expect(useTaskDraftStore.getState().draftTasks).toHaveLength(0);
  });

  it("confirmPastDeadline=false menolak tenggat lampau dan confirmPastDeadline=true menyimpannya", async () => {
    mockInsert.mockResolvedValue({ error: null });
    const onNavigate = vi.fn();

    useTaskDraftStore.setState({
      status: "draft",
      idempotencyKey: "idem-past-deadline",
      draftTasks: [
        {
          clientId: "c-past",
          title: "Tugas Tenggat Lampau",
          quadrant: "DO",
          deadline: "2020-05-01",
        },
      ],
    });

    const rejected = await useTaskDraftStore
      .getState()
      .confirmDraft("user-1", onNavigate, false);
    expect(rejected).toBe(false);
    expect(mockInsert).not.toHaveBeenCalled();
    expect(useMatrixStore.getState().tasks).toHaveLength(0);
    expect(useTaskDraftStore.getState().status).toBe("draft");

    const accepted = await useTaskDraftStore
      .getState()
      .confirmDraft("user-1", onNavigate, true);
    expect(accepted).toBe(true);
    expect(mockInsert).toHaveBeenCalledTimes(1);
    expect(useMatrixStore.getState().tasks.map((t) => t.id)).toEqual(["c-past"]);
    expect(onNavigate).toHaveBeenCalledTimes(1);
  });

  it("double submit diabaikan saat confirmDraft sedang berjalan", async () => {
    let resolveInsert: (value: { error: null }) => void = () => {};
    mockInsert.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveInsert = resolve;
        })
    );

    useTaskDraftStore.setState({
      status: "draft",
      idempotencyKey: "idem-double",
      draftTasks: [
        { clientId: "c-1", title: "Tugas Tunggal", quadrant: "DO", deadline: null },
      ],
    });

    const firstCall = useTaskDraftStore
      .getState()
      .confirmDraft("user-1", vi.fn());
    const secondCall = await useTaskDraftStore
      .getState()
      .confirmDraft("user-1", vi.fn());

    expect(secondCall).toBe(false);
    expect(mockInsert).toHaveBeenCalledTimes(1);

    resolveInsert({ error: null });
    expect(await firstCall).toBe(true);
  });

  it("dedupe Realtime vs state store tidak menghasilkan tugas ganda", () => {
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
});
