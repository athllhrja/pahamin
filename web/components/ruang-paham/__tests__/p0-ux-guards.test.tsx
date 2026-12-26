import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ActiveDocumentBar } from "@/components/ruang-paham/active-document-bar";
import { AiModeBadge } from "@/components/ruang-paham/cloud-ai-consent-dialog";
import { DocumentStatusBanner } from "@/components/ruang-paham/document-status-banner";
import { buildFaqs } from "@/components/settings/settings-data";

describe("P0 Ruang Paham & Privacy UX guards", () => {
  it("tidak lagi menampilkan quick prompt kuis pada ActiveDocumentBar (FR-CHAT-09)", () => {
    const html = renderToStaticMarkup(
      <ActiveDocumentBar
        document={{ id: "doc-1", title: "Algoritma.pdf", status: "READY" }}
        showQuickPrompts
        disabled={false}
        summarizing={false}
        onRetryProcess={() => {}}
        onSummarize={() => {}}
        onSelectPrompt={() => {}}
      />
    );

    expect(html).toContain("Ringkas poin utama dari dokumen ini");
    expect(html).not.toContain("Buat 3 soal latihan dari materi ini");
  });

  it("membedakan kegagalan PDF permanen (Unggah ulang PDF valid) vs gagal sementara (Coba lagi) dan mismatch indeks (FR-DOC-16/17)", () => {
    const permanentHtml = renderToStaticMarkup(
      <DocumentStatusBanner
        title="Rusak.pdf"
        status="FAILED"
        errorCode="NO_TEXT"
        summarizing={false}
        onRetryProcess={() => {}}
        onReuploadPdf={() => {}}
        onSummarize={() => {}}
      />
    );
    expect(permanentHtml).toContain("Unggah ulang PDF valid");
    expect(permanentHtml).not.toContain("Coba lagi");

    const retryableHtml = renderToStaticMarkup(
      <DocumentStatusBanner
        title="Timeout.pdf"
        status="FAILED"
        errorCode="PROCESSING_FAILED"
        summarizing={false}
        onRetryProcess={() => {}}
        onReuploadPdf={() => {}}
        onSummarize={() => {}}
      />
    );
    expect(retryableHtml).toContain("Coba lagi");
    expect(retryableHtml).not.toContain("Unggah ulang PDF valid");

    const mismatchHtml = renderToStaticMarkup(
      <DocumentStatusBanner
        title="Lama.pdf"
        status="READY"
        errorCode="EMBED_PROVIDER_MISMATCH"
        summarizing={false}
        onRetryProcess={() => {}}
        onReindexDocument={() => {}}
        onSummarize={() => {}}
      />
    );
    expect(mismatchHtml).toContain("Indeks ulang");
  });

  it("menampilkan badge AI Lokal vs Cloud serta FAQ privasi dinamis (FR-PRIV-03, FR-SET-06)", () => {
    const localBadge = renderToStaticMarkup(
      <AiModeBadge aiMode={{ provider: "ollama", model: "qwen2.5:3b" }} />
    );
    const cloudBadge = renderToStaticMarkup(
      <AiModeBadge aiMode={{ provider: "gemini", model: "gemini-2.5-flash" }} />
    );
    expect(localBadge).toContain("Mode Lokal Tanpa Kirim Keluar");
    expect(cloudBadge).toContain("Mode Cloud Terenkripsi");

    const localPrivacy = buildFaqs("ollama").find((item) => item.id === "privacy")?.answer ?? "";
    const cloudPrivacy = buildFaqs("gemini").find((item) => item.id === "privacy")?.answer ?? "";
    expect(localPrivacy).toContain("Ollama lokal");
    expect(cloudPrivacy).toContain("Google Gemini Cloud");
  });
});
