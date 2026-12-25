import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { HeaderNotifications } from "@/components/layout/header-notifications";

let mockReadIds: string[] = [];
const mockMarkAllRead = vi.fn(() => {
  mockReadIds = ["welcome", "streak"];
});

vi.mock("@/lib/stores/notification-store", async () => {
  const actual = await vi.importActual<
    typeof import("@/lib/stores/notification-store")
  >("@/lib/stores/notification-store");
  return {
    ...actual,
    useNotificationStore: <T,>(
      selector: (state: { readIds: string[]; markAllRead: () => void }) => T
    ) => selector({ readIds: mockReadIds, markAllRead: mockMarkAllRead }),
  };
});

describe("HeaderNotifications", () => {
  beforeEach(() => {
    mockReadIds = [];
    mockMarkAllRead.mockClear();
  });

  it("menampilkan titik merah saat ada notifikasi belum dibaca dan menyembunyikannya setelah dibaca semua", () => {
    const unreadHtml = renderToStaticMarkup(
      <HeaderNotifications open onToggle={() => {}} />
    );
    expect(unreadHtml).toContain("bg-red-500");
    expect(unreadHtml).toContain("Tandai semua dibaca");

    mockMarkAllRead();

    const readHtml = renderToStaticMarkup(
      <HeaderNotifications open onToggle={() => {}} />
    );
    expect(readHtml).not.toContain("bg-red-500");
    expect(readHtml).not.toContain("Tandai semua dibaca");
  });
});
