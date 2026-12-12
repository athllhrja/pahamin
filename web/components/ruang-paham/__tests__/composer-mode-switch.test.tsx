import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ComposerModeSwitch } from "@/components/ruang-paham/composer-mode-switch";

describe("ComposerModeSwitch", () => {
  it("hanya merender Chat dan Tugas tanpa chip gaya penjelasan", () => {
    const html = renderToStaticMarkup(
      <ComposerModeSwitch composerMode="chat" onSelectMode={() => {}} />
    );

    expect(html).toContain('role="group"');
    expect(html).toContain('aria-label="Mode composer"');
    expect(html).toContain(">Chat<");
    expect(html).toContain(">Tugas<");
    expect(html).not.toContain("Santai");
    expect(html).not.toContain("Analogi");
    expect(html).not.toContain("Step-by-step");
  });

  it("menandai tombol aktif dengan aria-pressed sesuai composerMode", () => {
    const chatHtml = renderToStaticMarkup(
      <ComposerModeSwitch composerMode="chat" onSelectMode={() => {}} />
    );
    const taskHtml = renderToStaticMarkup(
      <ComposerModeSwitch composerMode="task" onSelectMode={() => {}} />
    );

    expect(chatHtml).toMatch(/aria-pressed="true"[^>]*>.*?>Chat</);
    expect(taskHtml).toMatch(/aria-pressed="true"[^>]*>.*?>Tugas</);
  });
});
