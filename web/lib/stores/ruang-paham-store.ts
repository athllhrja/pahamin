import { create } from "zustand";
import {
  createJSONStorage,
  persist,
  type StateStorage,
} from "zustand/middleware";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import {
  validateChatSubmission,
  validatePdfFile,
} from "@/lib/schemas/ruang-paham";

export const DOCS_PAGE_SIZE = 15;
export const MESSAGES_PAGE_SIZE = 20;

export type ComposerMode = "chat" | "task";
export type ExplanationMode = "santai" | "analogi" | "step-by-step";

export interface DocumentItem {
  id: string;
  title: string;
  status: string;
  storagePath?: string;
}

export interface ChatSourceItem {
  potongan_id: string;
  halaman: number;
  cuplikan?: string;
}

export interface ChatMessageItem {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: ChatSourceItem[];
  fileName?: string;
  style?: ExplanationMode;
}

interface RuangPahamState {
  documents: DocumentItem[];
  activeDocId: string | null;
  messages: ChatMessageItem[];
  inputText: string;
  selectedFile: File | null;
  composerMode: ComposerMode;
  activeStyle: ExplanationMode;
  loading: boolean;
  uploadingFile: boolean;
  loadingMessages: boolean;
  loadingMoreDocs: boolean;
  loadingOlderMessages: boolean;
  hasMoreDocuments: boolean;
  hasOlderMessages: boolean;
  isRecording: boolean;
  requestToken: number;
  hydrate: (initialDocuments: DocumentItem[], hasMore?: boolean) => Promise<void>;
  loadMoreDocuments: (userId: string) => Promise<void>;
  selectDocument: (docId: string) => Promise<void>;
  loadOlderMessages: () => Promise<void>;
  startNewSession: () => void;
  setInputText: (value: string) => void;
  selectFile: (file: File | null) => void;
  setComposerMode: (mode: ComposerMode) => void;
  setActiveStyle: (style: ExplanationMode) => void;
  setIsRecording: (recording: boolean) => void;
  cancelRequest: () => void;
  sendMessage: (userId: string, overrideText?: string) => Promise<void>;
  regenerateLastResponse: (userId: string) => Promise<void>;
  deleteDocument: (userId: string, doc: DocumentItem) => Promise<void>;
}

const safeLocalStorage: StateStorage = {
  getItem: (name) =>
    typeof globalThis.localStorage === "undefined"
      ? null
      : globalThis.localStorage.getItem(name),
  setItem: (name, value) => {
    if (typeof globalThis.localStorage !== "undefined") {
      globalThis.localStorage.setItem(name, value);
    }
  },
  removeItem: (name) => {
    if (typeof globalThis.localStorage !== "undefined") {
      globalThis.localStorage.removeItem(name);
    }
  },
};

function hasSupabaseConfig(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

function parseSources(raw: unknown): ChatSourceItem[] | undefined {
  if (!Array.isArray(raw)) {
    return undefined;
  }
  const items: ChatSourceItem[] = [];
  for (const entry of raw) {
    if (
      typeof entry === "object" &&
      entry !== null &&
      "potongan_id" in entry &&
      "halaman" in entry
    ) {
      const record = entry as {
        potongan_id: unknown;
        halaman: unknown;
        cuplikan?: unknown;
      };
      items.push({
        potongan_id: String(record.potongan_id),
        halaman: Number(record.halaman),
        cuplikan:
          typeof record.cuplikan === "string" ? record.cuplikan : undefined,
      });
    }
  }
  return items.length > 0 ? items : undefined;
}

function buildPlaceholderReply(
  targetDocId: string | null,
  targetDocTitle: string,
  activeStyle: ExplanationMode
): ChatMessageItem {
  if (!targetDocId) {
    return {
      id: crypto.randomUUID(),
      role: "assistant",
      style: activeStyle,
      content:
        "Silakan unggah berkas **PDF** materi kuliah terlebih dahulu menggunakan tombol **Add +** atau seret langsung ke layar agar PahaMIn dapat menjawab berdasarkan isi dokumen Anda.",
    };
  }
  return {
    id: crypto.randomUUID(),
    role: "assistant",
    style: activeStyle,
    content: `### Ringkasan Materi\n\nMateri **${targetDocTitle}** siap dianalisis di Ruang Paham.\n\n- Ajukan pertanyaan spesifik mengenai konsep, definisi, atau contoh soal dari dokumen ini.`,
  };
}

export const useRuangPahamStore = create<RuangPahamState>()(
  persist(
    (set, get) => ({
  documents: [],
  activeDocId: null,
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

  hydrate: async (initialDocuments, hasMore = false) => {
    const firstDocId = initialDocuments[0]?.id ?? null;
    set({
      documents: initialDocuments,
      activeDocId: firstDocId,
      messages: [],
      hasMoreDocuments: hasMore,
      hasOlderMessages: false,
    });
    if (firstDocId && hasSupabaseConfig()) {
      await get().selectDocument(firstDocId);
    }
  },

  loadMoreDocuments: async (userId) => {
    const { loadingMoreDocs, hasMoreDocuments, documents } = get();
    if (loadingMoreDocs || !hasMoreDocuments || !hasSupabaseConfig()) {
      return;
    }

    set({ loadingMoreDocs: true });
    try {
      const supabase = createClient();
      const from = documents.length;
      const to = from + DOCS_PAGE_SIZE - 1;
      const { data, error } = await supabase
        .from("dokumen")
        .select("dokumen_id, nama_file, status_proses, lokasi_file")
        .eq("user_id", userId)
        .order("dibuat_pada", { ascending: false })
        .range(from, to);

      if (error) {
        console.error("Gagal memuat dokumen tambahan:", error);
        toast.error("Gagal memuat daftar dokumen berikutnya.");
        set({ loadingMoreDocs: false });
        return;
      }

      const nextDocs: DocumentItem[] = (data ?? []).map((row) => ({
        id: String(row.dokumen_id),
        title: String(row.nama_file),
        status: String(row.status_proses),
        storagePath: row.lokasi_file ? String(row.lokasi_file) : undefined,
      }));

      set((state) => ({
        documents: [...state.documents, ...nextDocs],
        hasMoreDocuments: nextDocs.length === DOCS_PAGE_SIZE,
        loadingMoreDocs: false,
      }));
    } catch (error: unknown) {
      console.error("Error saat memuat dokumen tambahan:", error);
      toast.error("Gagal memuat daftar dokumen berikutnya.");
      set({ loadingMoreDocs: false });
    }
  },

  selectDocument: async (docId) => {
    set({
      activeDocId: docId,
      loadingMessages: true,
      hasOlderMessages: false,
    });
    if (!hasSupabaseConfig()) {
      set({ messages: [], loadingMessages: false });
      return;
    }

    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("pesan_chat")
        .select("pesan_id, peran, isi, sumber")
        .eq("dokumen_id", docId)
        .order("urutan", { ascending: false })
        .range(0, MESSAGES_PAGE_SIZE - 1);

      if (error) {
        console.error("Gagal memuat pesan_chat:", error);
        toast.error("Gagal memuat riwayat percakapan dokumen.");
        set({ loadingMessages: false });
        return;
      }

      if (get().activeDocId !== docId) {
        return;
      }

      const rows = data ?? [];
      const mapped: ChatMessageItem[] = [...rows].reverse().map((row) => ({
        id: String(row.pesan_id),
        role: row.peran === "user" ? "user" : "assistant",
        content: String(row.isi),
        sources: parseSources(row.sumber),
      }));

      set({
        messages: mapped,
        hasOlderMessages: rows.length === MESSAGES_PAGE_SIZE,
        loadingMessages: false,
      });
    } catch (error: unknown) {
      console.error("Error saat memuat riwayat pesan_chat:", error);
      toast.error("Gagal memuat riwayat percakapan dokumen.");
      set({ loadingMessages: false });
    }
  },

  loadOlderMessages: async () => {
    const {
      activeDocId,
      loadingOlderMessages,
      hasOlderMessages,
      messages,
    } = get();
    if (
      !activeDocId ||
      loadingOlderMessages ||
      !hasOlderMessages ||
      !hasSupabaseConfig()
    ) {
      return;
    }

    set({ loadingOlderMessages: true });
    try {
      const supabase = createClient();
      const from = messages.length;
      const to = from + MESSAGES_PAGE_SIZE - 1;
      const { data, error } = await supabase
        .from("pesan_chat")
        .select("pesan_id, peran, isi, sumber")
        .eq("dokumen_id", activeDocId)
        .order("urutan", { ascending: false })
        .range(from, to);

      if (error) {
        console.error("Gagal memuat pesan sebelumnya:", error);
        toast.error("Gagal memuat riwayat pesan sebelumnya.");
        set({ loadingOlderMessages: false });
        return;
      }

      if (get().activeDocId !== activeDocId) {
        return;
      }

      const rows = data ?? [];
      const older: ChatMessageItem[] = [...rows].reverse().map((row) => ({
        id: String(row.pesan_id),
        role: row.peran === "user" ? "user" : "assistant",
        content: String(row.isi),
        sources: parseSources(row.sumber),
      }));

      set((state) => ({
        messages: [...older, ...state.messages],
        hasOlderMessages: rows.length === MESSAGES_PAGE_SIZE,
        loadingOlderMessages: false,
      }));
    } catch (error: unknown) {
      console.error("Error saat memuat pesan sebelumnya:", error);
      toast.error("Gagal memuat riwayat pesan sebelumnya.");
      set({ loadingOlderMessages: false });
    }
  },

  startNewSession: () => {
    set({
      activeDocId: null,
      messages: [],
      selectedFile: null,
      loading: false,
      uploadingFile: false,
      hasOlderMessages: false,
    });
  },

  setInputText: (value) => set({ inputText: value }),

  selectFile: (file) => {
    if (!file) {
      set({ selectedFile: null });
      return;
    }
    const validationError = validatePdfFile(file);
    if (validationError) {
      toast.error(validationError);
      return;
    }
    set({ selectedFile: file });
  },

  setComposerMode: (mode) => set({ composerMode: mode }),

  setActiveStyle: (style) => set({ activeStyle: style }),

  setIsRecording: (recording) => set({ isRecording: recording }),

  cancelRequest: () => {
    set((state) => ({
      loading: false,
      uploadingFile: false,
      requestToken: state.requestToken + 1,
    }));
    toast.info("Permintaan dibatalkan.");
  },

  sendMessage: async (userId, overrideText) => {
    const { inputText, selectedFile, activeDocId, loading } = get();
    if (loading) {
      return;
    }

    const effectiveText = overrideText ?? inputText;
    const validated = validateChatSubmission(effectiveText, selectedFile);
    if (!validated.ok) {
      toast.error(validated.message);
      return;
    }

    const currentToken = get().requestToken + 1;
    set({
      loading: true,
      uploadingFile: Boolean(validated.file),
      requestToken: currentToken,
    });

    try {
      let targetDocId = activeDocId;
      let targetDocTitle =
        get().documents.find((doc) => doc.id === activeDocId)?.title ??
        validated.file?.name ??
        "Dokumen";

      if (validated.file) {
        const newDocId = crypto.randomUUID();
        const storagePath = `${userId}/${newDocId}.pdf`;

        if (hasSupabaseConfig()) {
          const supabase = createClient();
          const { error: insertError } = await supabase.from("dokumen").insert({
            dokumen_id: newDocId,
            user_id: userId,
            nama_file: validated.file.name,
            lokasi_file: storagePath,
            ukuran_file: validated.file.size,
            status_proses: "PENDING",
          });

          if (insertError) {
            console.error("Gagal menyimpan metadata dokumen:", insertError);
            toast.error("Gagal mengunggah dokumen. Input Anda tetap aman.");
            set({ loading: false, uploadingFile: false });
            return;
          }

          const { error: uploadError } = await supabase.storage
            .from("dokumen-pdf")
            .upload(storagePath, validated.file, {
              contentType: "application/pdf",
            });

          if (uploadError) {
            console.error("Gagal mengunggah PDF ke storage:", uploadError);
            toast.error("Gagal mengunggah berkas PDF ke penyimpanan.");
            await supabase
              .from("dokumen")
              .update({ status_proses: "FAILED" })
              .eq("dokumen_id", newDocId);
            set({ loading: false, uploadingFile: false });
            return;
          }
        }

        if (get().requestToken !== currentToken) {
          return;
        }

        const newDoc: DocumentItem = {
          id: newDocId,
          title: validated.file.name,
          status: "PROCESSING",
          storagePath,
        };
        targetDocId = newDocId;
        targetDocTitle = validated.file.name;
        set((state) => ({
          documents: [newDoc, ...state.documents],
          activeDocId: newDocId,
          uploadingFile: false,
        }));
      }

      if (get().requestToken !== currentToken) {
        return;
      }

      const userBubble: ChatMessageItem = {
        id: crypto.randomUUID(),
        role: "user",
        content:
          validated.question ||
          `Jelaskan ringkasan dari berkas ${validated.file?.name ?? "PDF"}.`,
        fileName: validated.file?.name,
      };

      const assistantBubble = buildPlaceholderReply(
        targetDocId,
        targetDocTitle,
        get().activeStyle
      );

      set((state) => ({
        messages: [...state.messages, userBubble, assistantBubble],
        inputText: overrideText ? state.inputText : "",
        selectedFile: null,
        loading: false,
        uploadingFile: false,
      }));
    } catch (error: unknown) {
      console.error("Gagal memproses pesan Ruang Paham:", error);
      toast.error("Terjadi kendala saat mengirim pesan. Input Anda tetap aman.");
      set({ loading: false, uploadingFile: false });
    }
  },

  regenerateLastResponse: async () => {
    const { messages, activeDocId, documents, loading } = get();
    if (loading || messages.length === 0) {
      return;
    }

    const lastMessage = messages[messages.length - 1];
    if (lastMessage.role !== "assistant") {
      return;
    }

    const targetDocTitle =
      documents.find((doc) => doc.id === activeDocId)?.title ?? "Dokumen";
    const refreshed = buildPlaceholderReply(
      activeDocId,
      targetDocTitle,
      get().activeStyle
    );

    set({
      messages: [...messages.slice(0, -1), refreshed],
    });
    toast.success("Jawaban diperbarui.");
  },

  deleteDocument: async (userId, doc) => {
    try {
      if (hasSupabaseConfig()) {
        const supabase = createClient();
        const storagePath = doc.storagePath || `${userId}/${doc.id}.pdf`;

        const { error: storageError } = await supabase.storage
          .from("dokumen-pdf")
          .remove([storagePath]);

        if (storageError) {
          console.error("Gagal menghapus file PDF di storage:", storageError);
        }

        const { error: dbError } = await supabase
          .from("dokumen")
          .delete()
          .eq("dokumen_id", doc.id);

        if (dbError) {
          console.error("Gagal menghapus dokumen di database:", dbError);
          toast.error("Gagal menghapus dokumen. Silakan coba lagi.");
          return;
        }
      }

      set((state) => {
        const remaining = state.documents.filter((item) => item.id !== doc.id);
        const wasActive = state.activeDocId === doc.id;
        return {
          documents: remaining,
          activeDocId: wasActive ? null : state.activeDocId,
          messages: wasActive ? [] : state.messages,
        };
      });
      toast.success(`Dokumen "${doc.title}" berhasil dihapus.`);
    } catch (error: unknown) {
      console.error("Error saat menghapus dokumen:", error);
      toast.error("Gagal menghapus dokumen. Silakan coba lagi.");
    }
  },
    }),
    {
      name: "pahamin-chat-style",
      storage: createJSONStorage(() => safeLocalStorage),
      partialize: (state) => ({ activeStyle: state.activeStyle }),
    }
  )
);
