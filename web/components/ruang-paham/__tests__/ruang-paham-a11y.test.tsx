import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ChatComposer } from "@/components/ruang-paham/chat-composer";
import { ChatMessageList } from "@/components/ruang-paham/chat-message-list";
import { ComposerActions } from "@/components/ruang-paham/composer-actions";
import { ComposerModeSwitch } from "@/components/ruang-paham/composer-mode-switch";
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
  });

  it("menyediakan label aksesibel pada ChatComposer", () => {
    const html = renderToStaticMarkup(<ChatComposer userId="demo-user" />);

    expect(html).toContain('<label for="ruang-paham-input"');
    expect(html).toContain('id="ruang-paham-input"');
    expect(html).toContain("dark:bg-card");
  });

  it("menjaga ukuran hit target dan focus-visible pada ComposerActions serta dark token pada switch", () => {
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

    expect(actionsHtml).toContain("h-10 w-10");
    expect(actionsHtml).toContain("focus-visible:ring-2");
    expect(switchHtml).toContain("dark:bg-muted");
    expect(switchHtml).toContain("dark:bg-card");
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
    expect(html).not.toContain('whitespace-pre-wrap"></p>');
  });
});
