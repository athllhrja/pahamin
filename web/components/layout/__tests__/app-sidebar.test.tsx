import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { SidebarNav } from "@/components/layout/sidebar-nav";

vi.mock("next/navigation", () => ({
  usePathname: () => "/pengaturan/chat",
}));

vi.mock("@/components/providers/app-preferences-provider", () => ({
  useLanguage: () => ({ language: "id", setLanguage: vi.fn() }),
}));

interface ElementNode {
  type?: unknown;
  props?: {
    children?: ReactNode;
    href?: string;
    onClick?: () => void;
  };
}

function findClickTarget(node: ReactNode, label: string): (() => void) | null {
  if (node === null || node === undefined || typeof node !== "object") {
    return null;
  }
  if (Array.isArray(node)) {
    for (const item of node) {
      const found = findClickTarget(item, label);
      if (found) return found;
    }
    return null;
  }
  const element = node as ElementNode;
  const props = element.props;
  if (!props) return null;

  const textMatches = (child: ReactNode): boolean => {
    if (typeof child === "string") return child === label;
    if (Array.isArray(child)) return child.some(textMatches);
    if (child && typeof child === "object" && "props" in child) {
      return textMatches((child as ElementNode).props?.children);
    }
    return false;
  };

  if (typeof props.onClick === "function" && textMatches(props.children)) {
    return props.onClick;
  }
  return findClickTarget(props.children, label);
}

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

  it("memisahkan handler klik Notebook baru dan Ruang Paham", () => {
    const onNewSession = vi.fn();
    const onOpenRuangPaham = vi.fn();
    const onNavigate = vi.fn();

    const tree = SidebarNav({
      collapsed: false,
      onNewSession,
      onOpenRuangPaham,
      onNavigate,
    });

    const newSessionClick = findClickTarget(tree, "Notebook baru");
    const ruangPahamClick = findClickTarget(tree, "Ruang Paham");

    expect(newSessionClick).toBeTruthy();
    expect(ruangPahamClick).toBeTruthy();

    newSessionClick?.();
    expect(onNewSession).toHaveBeenCalledTimes(1);
    expect(onOpenRuangPaham).toHaveBeenCalledTimes(0);

    ruangPahamClick?.();
    expect(onOpenRuangPaham).toHaveBeenCalledTimes(1);
    expect(onNewSession).toHaveBeenCalledTimes(1);
    expect(onNavigate).toHaveBeenCalledTimes(2);
  });

  it("menandai tautan aktif dengan aria-current dan menjaga tombol hapus dokumen tetap terlihat saat fokus", () => {
    const html = renderToStaticMarkup(
      <AppSidebar
        isCollapsed={false}
        onToggle={() => {}}
        documents={[
          {
            id: "doc-1",
            title: "Ringkasan Aljabar.pdf",
            status: "READY",
          },
        ]}
        activeDocId="doc-1"
        onSelectDoc={() => {}}
        onNewSession={() => {}}
        onDeleteDoc={() => {}}
      />
    );

    expect(html).toContain('aria-current="page"');
    expect(html).toContain("md:group-focus-within:opacity-100");
    expect(html).toContain("focus-visible:opacity-100");
  });

  it("merender logo PahaMIn tanpa dialog admin dan tombol Buka sidebar saat collapsed", () => {
    const html = renderToStaticMarkup(
      <AppSidebar
        isCollapsed
        onToggle={() => {}}
        documents={[]}
        activeDocId={null}
        onSelectDoc={() => {}}
        onNewSession={() => {}}
      />
    );

    expect(html).toContain('aria-label="Logo PahaMIn"');
    expect(html).toContain('aria-label="Buka sidebar"');
    expect(html).not.toContain("Masuk sebagai admin");
  });
});
