import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FaqAccordionItem } from "@/components/settings/faq-accordion-item";

describe("FaqAccordionItem", () => {
  const sampleItem = {
    id: "sample",
    question: "Bagaimana cara unggah materi?",
    answer: "Pilih berkas PDF lalu kirim pertanyaan.",
  };

  it("merender grid accordion tertutup dengan animasi transisi halus saat isOpen false", () => {
    const html = renderToStaticMarkup(
      <FaqAccordionItem item={sampleItem} isOpen={false} onToggle={() => {}} />
    );

    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain("grid-rows-[0fr]");
    expect(html).toContain(sampleItem.answer);
  });

  it("merender grid accordion terbuka dan ikon chevron berputar saat isOpen true", () => {
    const html = renderToStaticMarkup(
      <FaqAccordionItem item={sampleItem} isOpen onToggle={() => {}} />
    );

    expect(html).toContain('aria-expanded="true"');
    expect(html).toContain("grid-rows-[1fr]");
    expect(html).toContain("rotate-180");
  });
});
