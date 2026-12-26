import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  parseChatStylePreference,
  parseCloudConsentAt,
} from "@/lib/profile/preference-sync";
import { useRuangPahamStore } from "@/lib/stores/ruang-paham-store";

vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}));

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

describe("activeStyle & Zustand persist", () => {
  beforeEach(() => {
    const memoryStorage = createMemoryStorage();
    vi.stubGlobal("localStorage", memoryStorage);
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    useRuangPahamStore.setState({
      documents: [{ id: "doc-1", title: "Fisika.pdf", status: "READY" }],
      activeDocId: "doc-1",
      messages: [],
      inputText: "",
      selectedFile: null,
      composerMode: "chat",
      activeStyle: "santai",
      loading: false,
      uploadingFile: false,
      loadingMessages: false,
      loadingMoreDocs: false,
      loadingOlderMessages: false,
      hasMoreDocuments: false,
      hasOlderMessages: false,
      isRecording: false,
      requestToken: 0,
    });
  });

  it("memiliki default santai, berubah lewat setActiveStyle, dan dipakai oleh sendMessage", async () => {
    expect(useRuangPahamStore.getState().activeStyle).toBe("santai");

    useRuangPahamStore.getState().setActiveStyle("step-by-step");
    expect(useRuangPahamStore.getState().activeStyle).toBe("step-by-step");

    useRuangPahamStore.getState().setInputText("Jelaskan hukum Newton");
    await useRuangPahamStore.getState().sendMessage("user-1");

    const assistantMsg = useRuangPahamStore
      .getState()
      .messages.find((msg) => msg.role === "assistant");
    expect(assistantMsg?.style).toBe("step-by-step");
  });

  it("menyimpan activeStyle ke localStorage dan terbaca ulang setelah rehydrate", async () => {
    useRuangPahamStore.getState().setActiveStyle("analogi");

    const raw = localStorage.getItem("pahamin-chat-style");
    expect(raw).toContain("analogi");
    expect(raw).not.toContain("documents");

    useRuangPahamStore.setState({ activeStyle: "santai" });
    localStorage.setItem("pahamin-chat-style", raw ?? "");
    expect(useRuangPahamStore.getState().activeStyle).toBe("santai");

    await useRuangPahamStore.persist.rehydrate();
    expect(useRuangPahamStore.getState().activeStyle).toBe("analogi");
  });

  it("syncStylePreference menyinkronkan mode demo dan cancelCloudConsent menutup dialog", async () => {
    const ok = await useRuangPahamStore.getState().syncStylePreference("step-by-step", "demo-user");
    expect(ok).toBe(true);
    expect(useRuangPahamStore.getState().activeStyle).toBe("step-by-step");

    useRuangPahamStore.setState({ cloudConsentOpen: true, pendingConsentAction: "upload" });
    useRuangPahamStore.getState().cancelCloudConsent();
    expect(useRuangPahamStore.getState().cloudConsentOpen).toBe(false);
    expect(useRuangPahamStore.getState().pendingConsentAction).toBeNull();

    expect(parseChatStylePreference({ chatStyle: "analogi" })).toBe("analogi");
    expect(parseChatStylePreference({ chatStyle: "invalid" })).toBe("santai");
    expect(
      parseCloudConsentAt({ persetujuanCloudAiPada: "2026-12-26T00:00:00Z" })
    ).toBe("2026-12-26T00:00:00Z");
    expect(parseCloudConsentAt({})).toBeNull();
  });
});
