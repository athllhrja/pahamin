import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { RuangPahamView } from "@/components/ruang-paham/ruang-paham-view";
import type { DocumentItem } from "@/lib/stores/ruang-paham-store";

vi.mock("@/lib/hooks/use-matrix-realtime", () => ({
  useMatrixRealtime: () => {},
}));

vi.mock("@/components/layout/app-header", () => ({
  AppHeader: () => <header data-testid="app-header" />,
}));

vi.mock("@/components/layout/app-sidebar", () => ({
  AppSidebar: () => <aside data-testid="app-sidebar" />,
}));

vi.mock("@/components/ruang-paham/chat-workspace", () => ({
  ChatWorkspace: ({ resolvingInitialDoc }: { resolvingInitialDoc?: boolean }) => (
    <main data-testid="chat-workspace" data-resolving={String(Boolean(resolvingInitialDoc))} />
  ),
}));

const mockState = {
  documents: [] as DocumentItem[],
  activeDocId: null as string | null,
  sessionIntent: "auto" as const,
  hasMoreDocuments: false,
  loadingMoreDocs: false,
  hydrate: vi.fn(),
  loadMoreDocuments: vi.fn(),
  selectDocument: vi.fn(),
  refreshProcessingDocuments: vi.fn(),
  startNewSession: vi.fn(),
  resumeSession: vi.fn(),
  deleteDocument: vi.fn(),
};

vi.mock("@/lib/stores/ruang-paham-store", async () => {
  const actual = await vi.importActual<typeof import("@/lib/stores/ruang-paham-store")>(
    "@/lib/stores/ruang-paham-store"
  );
  return {
    ...actual,
    useRuangPahamStore: <T,>(selector: (state: typeof mockState) => T) => selector(mockState),
  };
});

vi.mock("@/lib/stores/matrix-store", () => ({
  useMatrixStore: <T,>(selector: (state: { hydrate: () => void }) => T) =>
    selector({ hydrate: vi.fn() }),
}));

vi.mock("@/lib/stores/academic-store", () => ({
  useAcademicStore: <T,>(selector: (state: { hydrate: () => void }) => T) =>
    selector({ hydrate: vi.fn() }),
}));

describe("RuangPahamView initialSessionNew", () => {
  beforeEach(() => {
    mockState.activeDocId = null;
    mockState.sessionIntent = "auto";
  });

  it("menonaktifkan status resolvingInitialDoc ketika initialSessionNew aktif", () => {
    const htmlNew = renderToStaticMarkup(
      <RuangPahamView
        userId="user-1"
        userEmail="mhs@pahamin.id"
        displayName="Mahasiswa"
        initialDocuments={[{ id: "doc-1", title: "Materi.pdf", status: "READY" }]}
        initialMessages={[]}
        initialSessionNew
      />
    );
    expect(htmlNew).toContain('data-resolving="false"');

    const htmlDefault = renderToStaticMarkup(
      <RuangPahamView
        userId="user-1"
        userEmail="mhs@pahamin.id"
        displayName="Mahasiswa"
        initialDocuments={[{ id: "doc-1", title: "Materi.pdf", status: "READY" }]}
        initialMessages={[]}
      />
    );
    expect(htmlDefault).toContain('data-resolving="true"');
  });
});
