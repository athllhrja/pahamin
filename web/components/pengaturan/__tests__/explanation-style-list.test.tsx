import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { SidebarNav } from "@/components/layout/sidebar-nav";
import { ExplanationStyleList } from "@/components/pengaturan/explanation-style-list";
import { ActiveDocumentBar } from "@/components/ruang-paham/active-document-bar";
import { useRuangPahamStore } from "@/lib/stores/ruang-paham-store";

vi.mock("next/navigation", () => ({
  usePathname: () => "/pengaturan/chat",
}));

describe("Explanation style configuration", () => {
  it("tidak merender pemilih gaya chat di luar sidebar pada ActiveDocumentBar", () => {
    const html = renderToStaticMarkup(
      <ActiveDocumentBar
        document={{ id: "doc-1", title: "Materi.pdf", status: "READY" }}
        showQuickPrompts={false}
        disabled={false}
        summarizing={false}
        onRetryProcess={() => {}}
        onSummarize={() => {}}
        onSelectPrompt={() => {}}
      />
    );

    expect(html).not.toContain("Gaya:");
    expect(html).not.toContain("Pilih gaya penjelasan");
  });

  it("menempatkan navigasi konfigurasi chat di dalam sidebar dan merender ketiga opsi gaya", () => {
    const navHtml = renderToStaticMarkup(
      <SidebarNav collapsed={false} onNewSession={() => {}} />
    );
    expect(navHtml).toContain("Konfigurasi");
    expect(navHtml).toContain('href="/pengaturan/chat"');

    useRuangPahamStore.setState({ activeStyle: "step-by-step" });
    const styleHtml = renderToStaticMarkup(<ExplanationStyleList />);

    expect(styleHtml).toContain("Santai");
    expect(styleHtml).toContain("Analogi");
    expect(styleHtml).toContain("Step-by-step");
    expect(styleHtml).toContain('aria-checked="true"');
  });
});
