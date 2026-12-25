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
    });
    expect(useRuangPahamStore.getState().messages.map((m) => m.id)).toEqual(["m-1"]);
  });
});
