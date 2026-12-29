import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ChatWorkspace } from "@/components/ruang-paham/chat-workspace";
import type { ChatMessageItem, ComposerMode, DocumentItem } from "@/lib/stores/ruang-paham-store";

interface MockRuangPahamState {
  documents: DocumentItem[];
  activeDocId: string | null;
  messages: ChatMessageItem[];
  inputText: string;
  selectedFile: File | null;
  composerMode: ComposerMode;
  loading: boolean;
  uploadingFile: boolean;
  loadingMessages: boolean;
  summarizing: boolean;
  summaryOpen: boolean;
  documentCardOpen: boolean;
  hasOlderMessages: boolean;
  loadingOlderMessages: boolean;
  isRecording: boolean;
}

let mockState: MockRuangPahamState = {
  documents: [],
  activeDocId: null,
  messages: [],
  inputText: "",
  selectedFile: null,
  composerMode: "chat",
  loading: false,
  uploadingFile: false,
  loadingMessages: false,
  summarizing: false,
  summaryOpen: false,
  documentCardOpen: true,
  hasOlderMessages: false,
  loadingOlderMessages: false,
  isRecording: false,
};

vi.mock("@/lib/stores/ruang-paham-store", async () => {
  const actual = await vi.importActual<
    typeof import("@/lib/stores/ruang-paham-store")
  >("@/lib/stores/ruang-paham-store");
  return {
    ...actual,
    useRuangPahamStore: Object.assign(
      <T,>(selector: (state: MockRuangPahamState) => T) => selector(mockState),
      {
        getState: () => ({
          loadOlderMessages: vi.fn(),
          regenerateLastResponse: vi.fn(),
          setInputText: vi.fn(),
          selectFile: vi.fn(),
          setIsRecording: vi.fn(),
          setComposerMode: vi.fn(),
          retryProcessDocument: vi.fn(),
          summarizeDocument: vi.fn(),
          toggleSummaryOpen: vi.fn(),
          toggleDocumentCardOpen: vi.fn(),
          sendMessage: vi.fn(),
          cancelRequest: vi.fn(),
        }),
      }
    ),
  };
});

describe("ChatWorkspace mode & upload transitions", () => {
  beforeEach(() => {
    mockState = {
      documents: [],
      activeDocId: null,
      messages: [],
      inputText: "",
      selectedFile: null,
      composerMode: "chat",
      loading: false,
      uploadingFile: false,
      loadingMessages: false,
      summarizing: false,
      summaryOpen: false,
      documentCardOpen: true,
      hasOlderMessages: false,
      loadingOlderMessages: false,
      isRecording: false,
    };
  });

  it("tidak merender dokumen aktif atau ringkasan saat mengetik di mode Tugas", () => {
    mockState = {
      ...mockState,
      documents: [
        {
          id: "doc-1",
          title: "Karya Ilmiah.pdf",
          status: "READY",
          summary: {
            summary: "Ringkasan uji",
            key_points: ["Poin 1"],
            generated_at: "2026-12-26T00:00:00Z",
            cached: true,
          },
        },
      ],
      activeDocId: "doc-1",
      inputText: "Revisi bab 2 skripsi",
      composerMode: "task",
      summaryOpen: true,
    };

    const html = renderToStaticMarkup(<ChatWorkspace userId="demo-user" />);

    expect(html).toContain("Sederhanakan");
    expect(html).not.toContain("Karya Ilmiah.pdf");
    expect(html).not.toContain("Ringkasan Materi");
  });

  it("langsung keluar dari halaman awal ke tampilan percakapan saat upload atau loading aktif", () => {
    mockState = {
      ...mockState,
      documents: [{ id: "doc-2", title: "File Kedua.pdf", status: "PROCESSING" }],
      activeDocId: "doc-2",
      messages: [{ id: "u-1", role: "user", content: "", fileName: "File Kedua.pdf" }],
      composerMode: "chat",
      loading: true,
    };

    const html = renderToStaticMarkup(<ChatWorkspace userId="demo-user" />);

    expect(html).not.toContain("Sederhanakan");
    expect(html).toContain("Ruang Paham: File Kedua.pdf");
  });

  it("meneruskan status collapse kartu dokumen dan mencegah overflow horizontal", () => {
    mockState = {
      ...mockState,
      documents: [{ id: "doc-1", title: "Materi.pdf", status: "READY", pageCount: 12 }],
      activeDocId: "doc-1",
      messages: [{ id: "m-1", role: "user", content: "Halo" }],
      composerMode: "chat",
      documentCardOpen: false,
    };

    const chatHtml = renderToStaticMarkup(<ChatWorkspace userId="demo-user" />);
    expect(chatHtml).toContain("Materi.pdf");

    mockState = {
      ...mockState,
      documents: [],
      activeDocId: null,
      messages: [],
    };
    const emptyHtml = renderToStaticMarkup(<ChatWorkspace userId="demo-user" />);
    expect(emptyHtml).toContain("overflow-x-hidden");
  });
});
