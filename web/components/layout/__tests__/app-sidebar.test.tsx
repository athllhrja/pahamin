import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { AppSidebar } from "@/components/layout/app-sidebar";

vi.mock("next/navigation", () => ({
  usePathname: () => "/pengaturan/chat",
}));

describe("AppSidebar", () => {
  it("tidak menyorot Setelan & bantuan saat berada di /pengaturan/chat", () => {
    const html = renderToStaticMarkup(
      <AppSidebar
        isCollapsed={false}
        onToggle={() => {}}
        documents={[]}
        activeDocId={null}
        onSelectDoc={() => {}}
        onNewSession={() => {}}
      />
    );

    const chatMatch = html.match(/<a [^>]*href="\/pengaturan\/chat"[^>]*>/);
    const settingsMatch = html.match(/<a [^>]*href="\/settings"[^>]*>/);

    expect(chatMatch?.[0]).toContain("border-[#2563eb]");
    expect(settingsMatch?.[0]).toBeTruthy();
    expect(settingsMatch?.[0]).not.toContain("border-[#2563eb]");
  });

  it("merender mobile drawer tanpa tombol backdrop yang menghalangi Tutup menu", () => {
    const html = renderToStaticMarkup(
      <AppSidebar
        isCollapsed={false}
        onToggle={() => {}}
        documents={[]}
        activeDocId={null}
        onSelectDoc={() => {}}
        onNewSession={() => {}}
        mobileOpen
        onCloseMobile={() => {}}
      />
    );

    expect(html).toContain('aria-label="Tutup menu"');
    expect(html).not.toContain('aria-label="Tutup navigasi"');
    expect(html).toContain('role="dialog"');
  });
});
