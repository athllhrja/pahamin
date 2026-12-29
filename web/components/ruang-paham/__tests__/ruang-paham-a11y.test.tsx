import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ChatComposer } from "@/components/ruang-paham/chat-composer";
import { ChatMessageList } from "@/components/ruang-paham/chat-message-list";
import { ComposerActions } from "@/components/ruang-paham/composer-actions";
import { ComposerModeSwitch } from "@/components/ruang-paham/composer-mode-switch";
import { DocumentStatusBanner } from "@/components/ruang-paham/document-status-banner";
import { MarkdownContent } from "@/components/ruang-paham/markdown-content";

describe("Ruang Paham a11y & dark mode", () => {
  it("merender MarkdownContent dengan token dark mode dan tanpa h1 duplikat", () => {
    const html = renderToStaticMarkup(
      <MarkdownContent content={"# Ringkasan\n\nTeks **tebal** dan `kode`."} />
    );

    expect(html).not.toContain("<h1");
    expect(html).toContain("<h2");
    expect(html).toContain("dark:text-foreground");
    expect(html).toContain("dark:bg-muted");
    expect(html).toContain("break-words");
  });

  it("menyediakan label aksesibel dan susunan mobile Gemini pada ChatComposer", () => {
    const html = renderToStaticMarkup(<ChatComposer userId="demo-user" />);

    expect(html).toContain('<label for="ruang-paham-input"');
    expect(html).toContain('id="ruang-paham-input"');
    expect(html).toContain("dark:bg-card");
    expect(html).toContain('aria-label="Lampirkan PDF"');
    expect(html).toContain("field-sizing-content");
    expect(html).toContain("max-h-36");
    expect(html).toContain("overflow-y-auto");
    expect(html).toContain("items-end");
    expect(html).toContain("h-11 w-11");

    const plusIdx = html.indexOf('aria-label="Lampirkan PDF"');
    const textareaIdx = html.indexOf('id="ruang-paham-input"');
    const micIdx = html.indexOf('aria-label="Dikte suara"');
    expect(plusIdx).toBeGreaterThan(-1);
    expect(textareaIdx).toBeGreaterThan(plusIdx);
    expect(micIdx).toBeGreaterThan(textareaIdx);
  });

  it("menjaga ukuran hit target minimal 44x44px di mobile dan mempertahankan desktop pada ComposerActions", () => {
    const actionsHtml = renderToStaticMarkup(
      <ComposerActions
        composerMode="chat"
        loading={false}
        isRecording={false}
        hasContent
        isMultilineLayout={false}
        onAttachFile={() => {}}
        onToggleVoice={() => {}}
        onSubmit={() => {}}
        onCancel={() => {}}
      />
    );
    const switchHtml = renderToStaticMarkup(
      <ComposerModeSwitch composerMode="chat" onSelectMode={() => {}} />
    );

    expect(actionsHtml).toContain("h-11 w-11");
    expect(actionsHtml).toContain("md:h-10 md:w-10");
    expect(actionsHtml).toContain("hidden h-10");
    expect(actionsHtml).toContain("md:inline-flex");
    expect(actionsHtml).toContain('aria-label="Dikte suara"');
    expect(actionsHtml).toContain('aria-label="Kirim pesan"');
    expect(actionsHtml).toContain("focus-visible:ring-2");
    expect(switchHtml).toContain("min-h-11");
    expect(switchHtml).toContain("md:min-h-0");
    expect(switchHtml).toContain("dark:bg-muted");
    expect(switchHtml).toContain("dark:bg-card");
  });

  it("mendukung collapse & expand kartu dokumen pada mobile tanpa mengubah desktop", () => {
    const summary = {
      summary: "Ringkasan singkat materi.",
      key_points: ["Poin A"],
      generated_at: "2026-12-29T00:00:00Z",
      cached: true,
    };

    const collapsedHtml = renderToStaticMarkup(
      <DocumentStatusBanner
        title="PROPOSAL MAGANG_Optimalisasi Proses Operasional Panjang.pdf"
        status="READY"
        pageCount={12}
        summary={summary}
        summarizing={false}
        summaryOpen
        cardOpen={false}
        versi={1}
        onRetryProcess={() => {}}
        onSummarize={() => {}}
        onExtractTasks={() => {}}
        onUpdateVersion={() => {}}
        onUpdateMeta={() => {}}
        onToggleArchive={() => {}}
        onToggleSummary={() => {}}
        onToggleCard={() => {}}
      />
    );

    expect(collapsedHtml).toContain('aria-expanded="false"');
    expect(collapsedHtml).toContain('aria-label="Lihat detail dokumen"');
    expect(collapsedHtml).toContain("h-11 w-11");
    expect(collapsedHtml).toContain("md:hidden");
    expect(collapsedHtml).toContain("truncate");
    expect(collapsedHtml).toContain("hidden md:block");
    expect(collapsedHtml).toContain("hidden md:flex");

    const expandedHtml = renderToStaticMarkup(
      <DocumentStatusBanner
        title="PROPOSAL MAGANG_Optimalisasi Proses Operasional Panjang.pdf"
        status="READY"
        pageCount={12}
        summary={summary}
        summarizing={false}
        summaryOpen={false}
        cardOpen
        versi={1}
        onRetryProcess={() => {}}
        onSummarize={() => {}}
        onExtractTasks={() => {}}
        onUpdateVersion={() => {}}
        onUpdateMeta={() => {}}
        onToggleArchive={() => {}}
        onToggleSummary={() => {}}
        onToggleCard={() => {}}
      />
    );

    expect(expandedHtml).toContain('aria-expanded="true"');
    expect(expandedHtml).toContain('aria-label="Tutup detail dokumen"');
    expect(expandedHtml).toContain("12 halaman terindeks");
    expect(expandedHtml).toContain("Buat Ulang Ringkasan");
    expect(expandedHtml).toContain("Lihat Ringkasan");
    expect(expandedHtml).toContain("v1");
    expect(expandedHtml).toContain("Ekstrak Tugas &amp; Jadwal");
    expect(expandedHtml).toContain("Perbarui Versi");
    expect(expandedHtml).toContain("Arsipkan");
    expect(expandedHtml).toContain("dark:text-accent-foreground");
  });

  it("merender loading antrean di dalam ChatMessageList tanpa bubble teks kosong saat upload PDF saja", () => {
    const html = renderToStaticMarkup(
      <ChatMessageList
        messages={[
          {
            id: "u-1",
            role: "user",
            content: "",
            fileName: "File Kedua.pdf",
          },
        ]}
        loading
        loadingLabel="Memproses dokumen dalam antrean…"
        hasOlderMessages={false}
        loadingOlderMessages={false}
        onLoadOlder={() => {}}
        onRegenerate={() => {}}
      />
    );

    expect(html).toContain("File Kedua.pdf");
    expect(html).toContain("Memproses dokumen dalam antrean…");
    expect(html).not.toContain('whitespace-pre-wrap break-words"></p>');
  });
});
