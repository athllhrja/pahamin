import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ExplanationStyleList } from "@/components/pengaturan/explanation-style-list";
import { ActiveDocumentBar } from "@/components/ruang-paham/active-document-bar";
import { useRuangPahamStore } from "@/lib/stores/ruang-paham-store";

describe("Explanation style quick switcher", () => {
  it("merender pill gaya aktif di ActiveDocumentBar sebagai pemilih langsung", () => {
    const html = renderToStaticMarkup(
      <ActiveDocumentBar
        document={null}
        activeStyle="analogi"
        showQuickPrompts={false}
        disabled={false}
        summarizing={false}
        onRetryProcess={() => {}}
        onSummarize={() => {}}
        onSelectPrompt={() => {}}
      />
    );

    expect(html).toContain("Gaya: Analogi");
    expect(html).toContain('aria-label="Pilih gaya penjelasan"');
  });

  it("merender ketiga opsi gaya penjelasan dengan status terpilih dari store", () => {
    useRuangPahamStore.setState({ activeStyle: "step-by-step" });
    const html = renderToStaticMarkup(<ExplanationStyleList />);

    expect(html).toContain("Santai");
    expect(html).toContain("Analogi");
    expect(html).toContain("Step-by-step");
    expect(html).toContain('aria-checked="true"');
  });
});
