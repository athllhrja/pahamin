import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  DOCS_PAGE_SIZE,
  useRuangPahamStore,
  type DocumentItem,
} from "@/lib/stores/ruang-paham-store";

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

const mockStorageUpload = vi.fn();
const mockStorageRemove = vi.fn();
const mockInsert = vi.fn();
const mockDeleteEq = vi.fn();
const mockUpdateEq = vi.fn();
const mockSelectRange = vi.fn();
const mockSelectIn = vi.fn();

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    from: (table: string) => ({
      insert: (payload: unknown) => mockInsert(table, payload),
      delete: () => ({
        eq: (col: string, val: string) => mockDeleteEq(table, col, val),
      }),
      update: (payload: unknown) => ({
        eq: (col: string, val: string) => mockUpdateEq(table, col, val, payload),
      }),
      select: () => ({
        eq: () => ({
          order: () => ({
            range: (from: number, to: number) =>
              mockSelectRange(table, from, to),
          }),
        }),
        in: (col: string, vals: string[]) => mockSelectIn(table, col, vals),
      }),
    }),
    storage: {
      from: () => ({
        upload: (...args: unknown[]) => mockStorageUpload(...args),
        remove: (...args: unknown[]) => mockStorageRemove(...args),
      }),
    },
  }),
}));

function resetStore() {
  useRuangPahamStore.setState({
    documents: [],
    activeDocId: null,
    messages: [],
    inputText: "",
    selectedFile: null,
    loading: false,
    uploadingFile: false,
    summaryOpen: true,
    documentCardOpen: true,
    loadingMessages: false,
    loadingMoreDocs: false,
    loadingOlderMessages: false,
    hasMoreDocuments: false,
    hasOlderMessages: false,
    isRecording: false,
    requestToken: 0,
    sessionIntent: "auto",
  });
}

describe("useRuangPahamStore", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetStore();
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-test-key";
  });

  it("menolak file non-PDF pada selectFile dan menampilkan toast error", () => {
    const invalidFile = new File([new Uint8Array(64)], "foto.jpg", {
      type: "image/jpeg",
    });

    useRuangPahamStore.getState().selectFile(invalidFile);

    expect(useRuangPahamStore.getState().selectedFile).toBeNull();
    expect(mockToastError).toHaveBeenCalledWith(
      "Hanya berkas berformat PDF yang didukung."
    );
  });

  it("memuat riwayat pesan_chat saat hydrate dan membalik urutan kronologis", async () => {
    const initialDocs: DocumentItem[] = [
      { id: "doc-1", title: "Algoritma.pdf", status: "READY" },
    ];
    mockSelectRange.mockResolvedValueOnce({
      data: [
        { pesan_id: "m-2", peran: "assistant", isi: "Jawaban AI", sumber: [] },
        { pesan_id: "m-1", peran: "user", isi: "Pertanyaan user", sumber: [] },
      ],
      error: null,
    });

    await useRuangPahamStore.getState().hydrate(initialDocs, true);

    const state = useRuangPahamStore.getState();
    expect(state.activeDocId).toBe("doc-1");
    expect(state.hasMoreDocuments).toBe(true);
    expect(state.messages.map((m) => m.id)).toEqual(["m-1", "m-2"]);
  });

  it("mempertahankan inputText dan selectedFile saat upload gagal di Supabase", async () => {
    const pdfFile = new File([new Uint8Array(128)], "bab1.pdf", {
      type: "application/pdf",
    });
    useRuangPahamStore.getState().setInputText("Ringkas bab 1");
    useRuangPahamStore.getState().selectFile(pdfFile);

    mockInsert.mockResolvedValueOnce({ error: { message: "DB error" } });
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    await useRuangPahamStore.getState().sendMessage("user-1");

    const state = useRuangPahamStore.getState();
    expect(state.inputText).toBe("Ringkas bab 1");
    expect(state.selectedFile?.name).toBe("bab1.pdf");
    expect(state.uploadingFile).toBe(false);
    expect(state.loading).toBe(false);
    expect(mockToastError).toHaveBeenCalled();
    consoleSpy.mockRestore();
  });

  it("mengunggah PDF, menambah dokumen ke sidebar, dan mengosongkan input saat sukses", async () => {
    const pdfFile = new File([new Uint8Array(256)], "basis-data.pdf", {
      type: "application/pdf",
    });
    useRuangPahamStore.getState().setInputText("Jelaskan normalisasi");
    useRuangPahamStore.getState().selectFile(pdfFile);

    mockInsert.mockResolvedValueOnce({ error: null });
    mockStorageUpload.mockResolvedValueOnce({ error: null });

    await useRuangPahamStore.getState().sendMessage("user-1");

    const state = useRuangPahamStore.getState();
    expect(state.documents).toHaveLength(1);
    expect(state.documents[0]?.title).toBe("basis-data.pdf");
    expect(state.documents[0]?.status).toBe("PROCESSING");
    expect(state.messages).toHaveLength(2);
    expect(state.inputText).toBe("");
    expect(state.selectedFile).toBeNull();
    expect(state.uploadingFile).toBe(false);
  });

  it("memuat batch dokumen tambahan via loadMoreDocuments", async () => {
    useRuangPahamStore.setState({
      documents: [{ id: "doc-1", title: "Satu.pdf", status: "READY" }],
      hasMoreDocuments: true,
    });
    const batch = Array.from({ length: DOCS_PAGE_SIZE }, (_, idx) => ({
      dokumen_id: `doc-extra-${idx}`,
      nama_file: `File-${idx}.pdf`,
      status_proses: "READY",
      lokasi_file: `user-1/doc-extra-${idx}.pdf`,
    }));
    mockSelectRange.mockResolvedValueOnce({ data: batch, error: null });

    await useRuangPahamStore.getState().loadMoreDocuments("user-1");

    const state = useRuangPahamStore.getState();
    expect(state.documents).toHaveLength(1 + DOCS_PAGE_SIZE);
    expect(state.hasMoreDocuments).toBe(true);
  });

  it("memuat pesan lama di awal daftar via loadOlderMessages", async () => {
    useRuangPahamStore.setState({
      activeDocId: "doc-1",
      messages: [{ id: "m-new", role: "user", content: "Terbaru" }],
      hasOlderMessages: true,
    });
    mockSelectRange.mockResolvedValueOnce({
      data: [{ pesan_id: "m-old", peran: "user", isi: "Lama", sumber: [] }],
      error: null,
    });

    await useRuangPahamStore.getState().loadOlderMessages();

    const state = useRuangPahamStore.getState();
    expect(state.messages.map((m) => m.id)).toEqual(["m-old", "m-new"]);
    expect(state.hasOlderMessages).toBe(false);
  });

  it("menghapus file dari storage dan database serta mereset sesi aktif pada deleteDocument", async () => {
    const targetDoc: DocumentItem = {
      id: "doc-del",
      title: "Hapus.pdf",
      status: "READY",
      storagePath: "user-1/doc-del.pdf",
    };
    useRuangPahamStore.setState({
      documents: [targetDoc],
      activeDocId: "doc-del",
      messages: [{ id: "m-1", role: "user", content: "Halo" }],
    });
    mockStorageRemove.mockResolvedValueOnce({ error: null });
    mockDeleteEq.mockResolvedValueOnce({ error: null });

    await useRuangPahamStore.getState().deleteDocument("user-1", targetDoc);

    const state = useRuangPahamStore.getState();
    expect(mockStorageRemove).toHaveBeenCalledWith(["user-1/doc-del.pdf"]);
    expect(mockDeleteEq).toHaveBeenCalledWith("dokumen", "dokumen_id", "doc-del");
    expect(state.documents).toHaveLength(0);
    expect(state.activeDocId).toBeNull();
    expect(state.messages).toHaveLength(0);
  });

  it("membatalkan request aktif dan menaikkan requestToken pada cancelRequest", () => {
    useRuangPahamStore.setState({ loading: true, uploadingFile: true, requestToken: 1 });

    useRuangPahamStore.getState().cancelRequest();

    const state = useRuangPahamStore.getState();
    expect(state.loading).toBe(false);
    expect(state.uploadingFile).toBe(false);
    expect(state.requestToken).toBe(2);
    expect(mockToastInfo).toHaveBeenCalledWith("Permintaan dibatalkan.");
  });

  it("memperbarui jawaban terakhir pada regenerateLastResponse", async () => {
    useRuangPahamStore.setState({
      activeDocId: "doc-1",
      documents: [{ id: "doc-1", title: "Kalkulus.pdf", status: "READY" }],
      messages: [
        { id: "m-1", role: "user", content: "Ringkas" },
        { id: "m-2", role: "assistant", content: "Jawaban lama" },
      ],
    });

    await useRuangPahamStore.getState().regenerateLastResponse("user-1");

    const state = useRuangPahamStore.getState();
    expect(state.messages).toHaveLength(2);
    expect(state.messages[1]?.id).not.toBe("m-2");
    expect(mockToastSuccess).toHaveBeenCalledWith("Jawaban diperbarui.");
  });

  it("menutup ringkasan otomatis saat chat dimulai dan dapat dibuka kembali manual", async () => {
    await useRuangPahamStore.getState().hydrate(
      [{ id: "doc-1", title: "Kalkulus.pdf", status: "READY" }],
      false,
      []
    );
    expect(useRuangPahamStore.getState().summaryOpen).toBe(true);

    await useRuangPahamStore.getState().sendMessage("user-1", "Apa itu integral?");
    expect(useRuangPahamStore.getState().summaryOpen).toBe(false);

    useRuangPahamStore.getState().toggleSummaryOpen();
    expect(useRuangPahamStore.getState().summaryOpen).toBe(true);
  });

  it("menutup kartu dokumen otomatis saat chat dimulai dan dapat dibuka kembali manual", async () => {
    await useRuangPahamStore.getState().hydrate(
      [{ id: "doc-1", title: "Kalkulus.pdf", status: "READY" }],
      false,
      []
    );
    expect(useRuangPahamStore.getState().documentCardOpen).toBe(true);

    await useRuangPahamStore.getState().sendMessage("user-1", "Jelaskan integral");
    expect(useRuangPahamStore.getState().documentCardOpen).toBe(false);

    useRuangPahamStore.getState().toggleDocumentCardOpen();
    expect(useRuangPahamStore.getState().documentCardOpen).toBe(true);

    useRuangPahamStore.getState().startNewSession();
    expect(useRuangPahamStore.getState().documentCardOpen).toBe(true);
  });

  it("mempertahankan sesi Notebook baru saat hydrate dipanggil setelah navigasi", async () => {
    const initialDocs: DocumentItem[] = [
      { id: "doc-1", title: "Basis Data.pdf", status: "READY" },
      { id: "doc-2", title: "Jaringan.pdf", status: "READY" },
    ];
    await useRuangPahamStore.getState().hydrate(initialDocs, false, [
      { id: "m-1", role: "user", content: "Chat terakhir" },
    ]);
    expect(useRuangPahamStore.getState().activeDocId).toBe("doc-1");

    useRuangPahamStore.getState().startNewSession();
    expect(useRuangPahamStore.getState().activeDocId).toBeNull();
    expect(useRuangPahamStore.getState().messages).toEqual([]);

    await useRuangPahamStore.getState().hydrate(initialDocs, false, [
      { id: "m-1", role: "user", content: "Chat terakhir" },
    ]);

    const state = useRuangPahamStore.getState();
    expect(state.activeDocId).toBeNull();
    expect(state.messages).toEqual([]);
    expect(state.sessionIntent).toBe("new");
    expect(state.documents).toHaveLength(2);
  });

  it("mempertahankan dokumen terpilih saat hydrate dipanggil dari halaman lain", async () => {
    const initialDocs: DocumentItem[] = [
      { id: "doc-1", title: "Satu.pdf", status: "READY" },
      { id: "doc-2", title: "Dua.pdf", status: "READY" },
    ];
    mockSelectRange.mockResolvedValueOnce({
      data: [{ pesan_id: "m-2", peran: "user", isi: "Pesan doc-2", sumber: [] }],
      error: null,
    });

    await useRuangPahamStore.getState().selectDocument("doc-2");
    await useRuangPahamStore.getState().hydrate(initialDocs, false, [
      { id: "m-1", role: "user", content: "Pesan doc-1" },
    ]);

    const state = useRuangPahamStore.getState();
    expect(state.activeDocId).toBe("doc-2");
    expect(state.messages.map((m) => m.id)).toEqual(["m-2"]);
  });

  it("resumeSession mempertahankan chat aktif dan memulihkan dokumen terbaru bila berasal dari Notebook baru", async () => {
    const initialDocs: DocumentItem[] = [
      { id: "doc-1", title: "Satu.pdf", status: "READY" },
      { id: "doc-2", title: "Dua.pdf", status: "READY" },
    ];
    mockSelectRange.mockResolvedValueOnce({
      data: [{ pesan_id: "m-2", peran: "user", isi: "Aktif", sumber: [] }],
      error: null,
    });

    await useRuangPahamStore.getState().hydrate(initialDocs, false, []);
    await useRuangPahamStore.getState().selectDocument("doc-2");
    useRuangPahamStore.getState().resumeSession();
    expect(useRuangPahamStore.getState().activeDocId).toBe("doc-2");

    useRuangPahamStore.getState().startNewSession();
    mockSelectRange.mockResolvedValueOnce({
      data: [{ pesan_id: "m-1", peran: "user", isi: "Terakhir", sumber: [] }],
      error: null,
    });
    useRuangPahamStore.getState().resumeSession();

    await vi.waitFor(() => {
      expect(useRuangPahamStore.getState().activeDocId).toBe("doc-1");
      expect(useRuangPahamStore.getState().messages.map((m) => m.id)).toEqual(["m-1"]);
    });
  });

  it("langsung masuk percakapan baru dengan bubble PDF saat mengunggah file ke-2 dan melakukan rollback jika gagal", async () => {
    useRuangPahamStore.setState({
      documents: [{ id: "doc-1", title: "File1.pdf", status: "READY" }],
      activeDocId: "doc-1",
      messages: [{ id: "m-old", role: "user", content: "Pesan file 1" }],
      sessionIntent: "selected",
    });

    const secondFile = new File([new Uint8Array(128)], "File2.pdf", {
      type: "application/pdf",
    });
    let resolveInsert!: (value: { error: null }) => void;
    mockInsert.mockImplementationOnce(
      () =>
        new Promise<{ error: null }>((resolve) => {
          resolveInsert = resolve;
        })
    );
    mockStorageUpload.mockResolvedValueOnce({ error: null });

    useRuangPahamStore.getState().selectFile(secondFile);
    useRuangPahamStore.getState().setInputText("Ringkas file 2");
    const pendingSend = useRuangPahamStore.getState().sendMessage("user-1");

    const midState = useRuangPahamStore.getState();
    expect(midState.loading).toBe(true);
    expect(midState.uploadingFile).toBe(true);
    expect(midState.selectedFile).toBeNull();
    expect(midState.inputText).toBe("");
    expect(midState.messages).toHaveLength(1);
    expect(midState.messages[0]?.fileName).toBe("File2.pdf");

    resolveInsert({ error: null });
    await pendingSend;

    const finalState = useRuangPahamStore.getState();
    expect(finalState.documents[0]?.title).toBe("File2.pdf");
    expect(finalState.activeDocId).toBe(finalState.documents[0]?.id);
    expect(finalState.messages).toHaveLength(2);
    expect(finalState.loading).toBe(false);
  });

  it("pada mode live API, upload PDF tanpa pertanyaan tetap masuk percakapan dan memproses antrean hingga READY", async () => {
    vi.stubGlobal("window", {});
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ document_id: "new-doc", status: "PROCESSING" }),
    });
    vi.stubGlobal("fetch", fetchMock);
    mockInsert.mockResolvedValueOnce({ error: null });
    mockStorageUpload.mockResolvedValueOnce({ error: null });
    mockSelectIn.mockImplementationOnce(
      async (_table: string, _col: string, vals: string[]) => ({
        data: [
          {
            dokumen_id: vals[0],
            status_proses: "READY",
            jumlah_halaman: 12,
            kode_error: null,
            ringkasan: null,
            ringkasan_dibuat_pada: null,
          },
        ],
        error: null,
      })
    );

    const pdfOnly = new File([new Uint8Array(128)], "Skripsi.pdf", {
      type: "application/pdf",
    });
    useRuangPahamStore.getState().selectFile(pdfOnly);

    try {
      await useRuangPahamStore.getState().sendMessage("user-1");
    } finally {
      vi.unstubAllGlobals();
    }

    const state = useRuangPahamStore.getState();
    expect(state.documents).toHaveLength(1);
    expect(state.documents[0]?.status).toBe("READY");
    expect(state.documents[0]?.pageCount).toBe(12);
    expect(state.activeDocId).toBe(state.documents[0]?.id);
    expect(state.messages).toHaveLength(2);
    expect(state.messages[0]?.fileName).toBe("Skripsi.pdf");
    expect(state.messages[1]?.content).toContain("12 halaman terindeks");
    expect(state.loading).toBe(false);
    expect(state.uploadingFile).toBe(false);
  });

  it("membuka Notebook baru dengan daftar dokumen utuh saat login ulang dan tetap mengizinkan memilih dokumen dari sidebar", async () => {
    const initialDocs: DocumentItem[] = [
      { id: "doc-1", title: "Basis Data.pdf", status: "READY" },
      { id: "doc-2", title: "Algoritma.pdf", status: "READY" },
    ];
    useRuangPahamStore.getState().startNewSession();
    await useRuangPahamStore.getState().hydrate(initialDocs, false, []);

    const afterLoginState = useRuangPahamStore.getState();
    expect(afterLoginState.sessionIntent).toBe("new");
    expect(afterLoginState.activeDocId).toBeNull();
    expect(afterLoginState.messages).toEqual([]);
    expect(afterLoginState.documents.map((doc) => doc.id)).toEqual(["doc-1", "doc-2"]);

    mockSelectRange.mockResolvedValueOnce({
      data: [{ pesan_id: "m-2", peran: "assistant", isi: "Ringkasan doc-2", sumber: [] }],
      error: null,
    });
    await useRuangPahamStore.getState().selectDocument("doc-2");

    const afterPickState = useRuangPahamStore.getState();
    expect(afterPickState.sessionIntent).toBe("selected");
    expect(afterPickState.activeDocId).toBe("doc-2");
    expect(afterPickState.messages.map((msg) => msg.id)).toEqual(["m-2"]);
  });
});
