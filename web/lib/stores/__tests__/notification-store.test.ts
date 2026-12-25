import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  INITIAL_NOTIFICATIONS,
  isNotificationRead,
  useNotificationStore,
} from "@/lib/stores/notification-store";

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (key: string) => store.get(key) ?? null,
    key: (index: number) => Array.from(store.keys())[index] ?? null,
    removeItem: (key: string) => {
      store.delete(key);
    },
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
  };
}

describe("useNotificationStore", () => {
  beforeEach(() => {
    vi.stubGlobal("localStorage", createMemoryStorage());
    useNotificationStore.setState({ readIds: [] });
  });

  it("memiliki notifikasi belum dibaca awalnya lalu menandai semuanya dibaca lewat markAllRead", () => {
    const initialUnread = INITIAL_NOTIFICATIONS.filter(
      (item) => !isNotificationRead(item, useNotificationStore.getState().readIds)
    );
    expect(initialUnread).toHaveLength(1);

    useNotificationStore.getState().markAllRead();

    const afterUnread = INITIAL_NOTIFICATIONS.filter(
      (item) => !isNotificationRead(item, useNotificationStore.getState().readIds)
    );
    expect(afterUnread).toHaveLength(0);
  });

  it("menyimpan readIds ke localStorage dan memulihkannya saat rehydrate", async () => {
    useNotificationStore.getState().markAllRead();

    const raw = localStorage.getItem("pahamin-notifications");
    expect(raw).toContain("welcome");

    useNotificationStore.setState({ readIds: [] });
    localStorage.setItem("pahamin-notifications", raw ?? "");
    expect(useNotificationStore.getState().readIds).toEqual([]);

    await useNotificationStore.persist.rehydrate();
    expect(useNotificationStore.getState().readIds).toContain("welcome");
  });
});
