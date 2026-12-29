import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { toast } from "sonner";
import { logUserActivity } from "@/lib/activity/log-activity";
import { safeLocalStorage } from "@/lib/stores/safe-storage";
import {
  AiApiError,
  extractTasksFromDocument,
  mapDocumentErrorCode,
  normalizeDocumentStatus,
  parseSavedSummary,
  requestDocumentSummary,
  sendChatQuestion,
  triggerProcessDocument,
  type AiModeInfo,
  type SourceItem,
  type SummaryData,
} from "@/lib/ai/client";
import type { DocumentCategory } from "@/lib/schemas/academic";
import { getJakartaTodayIso } from "@/lib/tasks/classify-task";
import {
  fetchDocumentSnapshots,
  waitUntilDocumentSettled,
  type DocumentStatusSnapshot,
} from "@/lib/ai/ruang-paham-actions";
import { persistPreferencePatch } from "@/lib/profile/preference-sync";
import { createClient } from "@/lib/supabase/client";
import {
  chatRequestSchema,
  validateChatSubmission,
  validatePdfFile,
} from "@/lib/schemas/ruang-paham";

export const DOCS_PAGE_SIZE = 15;
export const MESSAGES_PAGE_SIZE = 20;
const INSUFFICIENT_CONTEXT_TEXT =
  "Informasi tersebut tidak ditemukan dalam materi.";

export function getChatLoadingLabel(
  uploadingFile: boolean,
  docStatus?: string
): string {
  if (uploadingFile) {
    return "Mengunggah berkas PDF…";
  }
  if (docStatus === "PROCESSING" || docStatus === "PENDING") {
    return "Memproses dokumen dalam antrean…";
  }
  return "PahaMIn sedang memproses materi…";
}

export type ComposerMode = "chat" | "task";
export type ExplanationMode = "santai" | "analogi" | "step-by-step";
export type SessionIntent = "auto" | "new" | "selected";

export interface DocumentItem {
  id: string;
  title: string;
  status: string;
  storagePath?: string;
  pageCount?: number | null;
  errorCode?: string | null;
  summary?: SummaryData | null;
  category?: DocumentCategory;
  matkulId?: string | null;
  archived?: boolean;
  versi?: number;
}

export type ChatSourceItem = SourceItem;

export interface ChatMessageItem {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: ChatSourceItem[];
  fileName?: string;
  style?: ExplanationMode;
  docVersion?: number;
  isInsufficientContext?: boolean;
}

export interface RuangPahamServerMeta {
  chatStyle?: ExplanationMode;
  aiMode?: AiModeInfo;
  cloudConsentAt?: string | null;
}

interface RuangPahamState {
  documents: DocumentItem[];
  activeDocId: string | null;
  messages: ChatMessageItem[];
  inputText: string;
  selectedFile: File | null;
  composerMode: ComposerMode;
  activeStyle: ExplanationMode;
  aiMode: AiModeInfo;
  cloudConsentAt: string | null;
  cloudConsentOpen: boolean;
  pendingConsentAction: "upload" | null;
  loading: boolean;
  uploadingFile: boolean;
  reuploading: boolean;
  summarizing: boolean;
  extractingTasks: boolean;
  summaryOpen: boolean;
  documentCardOpen: boolean;
  docCategoryFilter: string;
  docCourseFilter: string;
  showArchivedDocs: boolean;
  loadingMessages: boolean;
  loadingMoreDocs: boolean;
  loadingOlderMessages: boolean;
  hasMoreDocuments: boolean;
  hasOlderMessages: boolean;
  isRecording: boolean;
  requestToken: number;
  sessionIntent: SessionIntent;
  hydrate: (
    initialDocuments: DocumentItem[],
    hasMore?: boolean,
    initialMessages?: ChatMessageItem[],
    serverMeta?: RuangPahamServerMeta
  ) => Promise<void>;
  loadMoreDocuments: (userId: string) => Promise<void>;
  selectDocument: (docId: string) => Promise<void>;
  loadOlderMessages: () => Promise<void>;
  refreshProcessingDocuments: () => Promise<void>;
  retryProcessDocument: (
    docId: string,
    reprocess?: boolean,
    bumpVersion?: boolean
  ) => Promise<boolean>;
  reuploadFailedDocument: (userId: string, docId: string, file: File) => Promise<boolean>;
  updateDocumentVersion: (userId: string, docId: string, file: File) => Promise<boolean>;
  reindexDocument: (docId: string) => Promise<boolean>;
  summarizeDocument: (docId: string, regenerate: boolean) => Promise<void>;
  extractDocumentTasks: (docId: string) => Promise<boolean>;
  updateDocumentMetadata: (
    docId: string,
    patch: { category?: DocumentCategory; matkulId?: string | null }
  ) => Promise<boolean>;
  toggleArchiveDocument: (docId: string, archive: boolean) => Promise<boolean>;
  setDocCategoryFilter: (category: string) => void;
  setDocCourseFilter: (courseId: string) => void;
  setShowArchivedDocs: (show: boolean) => void;
  toggleSummaryOpen: () => void;
  toggleDocumentCardOpen: () => void;
  startNewSession: () => void;
  resumeSession: () => void;
  setInputText: (value: string) => void;
  selectFile: (file: File | null) => void;
  setComposerMode: (mode: ComposerMode) => void;
  setActiveStyle: (style: ExplanationMode) => void;
  syncStylePreference: (style: ExplanationMode, userId?: string) => Promise<boolean>;
  acceptCloudConsent: (userId: string) => Promise<void>;
  cancelCloudConsent: () => void;
  setIsRecording: (recording: boolean) => void;
  cancelRequest: () => void;
  sendMessage: (userId: string, overrideText?: string) => Promise<void>;
  regenerateLastResponse: (userId: string) => Promise<void>;
  deleteDocument: (userId: string, doc: DocumentItem) => Promise<void>;
}

function hasSupabaseConfig(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

function canCallBrowserApi(): boolean {
  return typeof window !== "undefined";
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

function mapMessageRows(rows: Array<Record<string, unknown>>): ChatMessageItem[] {
  return [...rows].reverse().map((row) => {
    const role = row.peran === "user" ? "user" : "assistant";
    const content = String(row.isi ?? "");
    const sources = parseSources(row.sumber);
    return {
      id: String(row.pesan_id),
      role,
      content,
      sources,
      docVersion: typeof row.versi_dokumen === "number" ? row.versi_dokumen : 1,
      isInsufficientContext:
        role === "assistant" &&
        content === INSUFFICIENT_CONTEXT_TEXT &&
        (!sources || sources.length === 0),
    };
  });
}

function normalizeDocCategory(raw: unknown): DocumentCategory {
  if (raw === "silabus" || raw === "materi" || raw === "referensi" || raw === "tugas") {
    return raw;
  }
  return "materi";
}

function mapDocumentRow(row: Record<string, unknown>): DocumentItem {
  return {
    id: String(row.dokumen_id),
    title: String(row.nama_file),
    status: normalizeDocumentStatus(row.status_proses),
    storagePath: row.lokasi_file ? String(row.lokasi_file) : undefined,
    pageCount:
      typeof row.jumlah_halaman === "number" ? row.jumlah_halaman : null,
    errorCode: typeof row.kode_error === "string" ? row.kode_error : null,
    summary: parseSavedSummary(row.ringkasan, row.ringkasan_dibuat_pada),
    category: normalizeDocCategory(row.kategori),
    matkulId: row.matkul_id ? String(row.matkul_id) : null,
    archived: row.diarsipkan === true,
    versi: typeof row.versi === "number" ? row.versi : 1,
  };
}

function applySnapshotToDocs(
  documents: DocumentItem[],
  snapshot: DocumentStatusSnapshot
): DocumentItem[] {
  return documents.map((doc) => {
    if (doc.id !== snapshot.id) {
      return doc;
    }
    if (doc.status === "PROCESSING" && snapshot.status === "READY") {
      toast.success(`"${doc.title}" siap untuk tanya jawab!`);
    } else if (doc.status === "PROCESSING" && snapshot.status === "FAILED") {
      toast.error(mapDocumentErrorCode(snapshot.errorCode));
    }
    return {
      ...doc,
      status: snapshot.status,
      pageCount: snapshot.pageCount,
      errorCode: snapshot.errorCode,
      summary: snapshot.summary ?? doc.summary,
      ...(typeof snapshot.versi === "number" ? { versi: snapshot.versi } : {}),
    };
  });
}

function fetchMessageRange(docId: string, from: number, to: number) {
  const supabase = createClient();
  return supabase
    .from("pesan_chat")
    .select("pesan_id, peran, isi, sumber, versi_dokumen")
    .eq("dokumen_id", docId)
    .order("urutan", { ascending: false })
    .range(from, to)
    .then((primary) => {
      if (
        primary.error &&
        (primary.error.code === "42703" || primary.error.code === "PGRST204")
      ) {
        return supabase
          .from("pesan_chat")
          .select("pesan_id, peran, isi, sumber")
          .eq("dokumen_id", docId)
          .order("urutan", { ascending: false })
          .range(from, to);
      }
      return primary;
    });
}

function buildFallbackReply(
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

function mergeDocumentsWithMore(
  serverDocs: DocumentItem[],
  existingDocs: DocumentItem[],
  hasMore: boolean,
  activeDocId: string | null
): DocumentItem[] {
  if (!hasMore || !activeDocId) {
    return serverDocs;
  }
  const serverIds = new Set(serverDocs.map((doc) => doc.id));
  if (serverIds.has(activeDocId)) {
    return serverDocs;
  }
  const extraActive = existingDocs.find((doc) => doc.id === activeDocId);
  return extraActive ? [...serverDocs, extraActive] : serverDocs;
}

async function replacePdfHelper(
  userId: string,
  docId: string,
  file: File,
  isVersionBump: boolean
): Promise<boolean> {
  const validationError = validatePdfFile(file);
  if (validationError) {
    toast.error(validationError);
    return false;
  }
  const store = useRuangPahamStore.getState();
  if (store.reuploading) {
    return false;
  }
  if (store.aiMode.provider === "gemini" && !store.cloudConsentAt) {
    toast.error("Setujui persetujuan AI Cloud terlebih dahulu sebelum memproses dokumen.");
    return false;
  }
  const previousDocs = store.documents;
  const target = previousDocs.find((doc) => doc.id === docId);
  if (!target) {
    return false;
  }
  const storagePath = target.storagePath || `${userId}/${docId}.pdf`;
  const nextVersion = isVersionBump ? (target.versi ?? 1) + 1 : (target.versi ?? 1);

  useRuangPahamStore.setState({ reuploading: true });
  try {
    if (hasSupabaseConfig()) {
      const supabase = createClient();
      const { error: uploadError } = await supabase.storage
        .from("dokumen-pdf")
        .upload(storagePath, file, {
          contentType: "application/pdf",
          upsert: true,
        });
      if (uploadError) {
        console.error("Gagal memperbarui PDF di storage:", uploadError);
        toast.error("Gagal mengunggah berkas PDF ke penyimpanan.");
        return false;
      }

      const { error: updateError } = await supabase
        .from("dokumen")
        .update({
          nama_file: file.name,
          ukuran_file: file.size,
          ...(!isVersionBump ? { status_proses: "PENDING", kode_error: null } : {}),
        })
        .eq("dokumen_id", docId);
      if (updateError) {
        console.error("Gagal memperbarui metadata dokumen:", updateError);
        toast.error("Gagal memperbarui metadata dokumen.");
        return false;
      }
    }

    useRuangPahamStore.setState((state) => ({
      documents: state.documents.map((doc) =>
        doc.id === docId
          ? {
              ...doc,
              title: file.name,
              errorCode: null,
              status: isVersionBump ? "PROCESSING" : "PENDING",
              versi: nextVersion,
              summary: isVersionBump ? null : doc.summary,
            }
          : doc
      ),
    }));

    void logUserActivity({
      userId,
      aksi: isVersionBump ? "perbarui_versi" : "unggah_ulang_dokumen",
      entitasJenis: "dokumen",
      entitasId: docId,
      ringkasan: `${isVersionBump ? "Memperbarui versi" : "Mengunggah ulang"} dokumen "${file.name}"`,
    });

    if (canCallBrowserApi() && hasSupabaseConfig()) {
      const started = await useRuangPahamStore
        .getState()
        .retryProcessDocument(docId, isVersionBump, isVersionBump);
      if (!started) {
        return false;
      }
      await waitUntilDocumentSettled(docId, (snapshot) => {
        useRuangPahamStore.setState((state) => ({
          documents: applySnapshotToDocs(state.documents, snapshot),
        }));
      });
    } else if (isVersionBump) {
      useRuangPahamStore.setState((state) => ({
        documents: state.documents.map((doc) =>
          doc.id === docId ? { ...doc, status: "READY" } : doc
        ),
      }));
    }

    toast.success(
      isVersionBump
        ? `Versi v${nextVersion} dokumen "${file.name}" berhasil diperbarui.`
        : `Dokumen "${file.name}" berhasil diunggah ulang.`
    );
    return true;
  } catch (error: unknown) {
    console.error("Gagal mengganti berkas PDF dokumen:", error);
    useRuangPahamStore.setState({ documents: previousDocs });
    toast.error(
      error instanceof Error ? error.message : "Gagal memperbarui berkas PDF."
    );
    return false;
  } finally {
    useRuangPahamStore.setState({ reuploading: false });
  }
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
      aiMode: { provider: "ollama", model: "qwen2.5:3b" },
      cloudConsentAt: null,
      cloudConsentOpen: false,
      pendingConsentAction: null,
      loading: false,
      uploadingFile: false,
      reuploading: false,
      summarizing: false,
      extractingTasks: false,
      summaryOpen: true,
      documentCardOpen: true,
      docCategoryFilter: "all",
      docCourseFilter: "all",
      showArchivedDocs: false,
      loadingMessages: false,
      loadingMoreDocs: false,
      loadingOlderMessages: false,
      hasMoreDocuments: false,
      hasOlderMessages: false,
      isRecording: false,
      requestToken: 0,
      sessionIntent: "auto",

      hydrate: async (
        initialDocuments,
        hasMore = false,
        initialMessages,
        serverMeta
      ) => {
        const metaUpdates: Partial<RuangPahamState> = {};
        if (serverMeta?.aiMode) {
          metaUpdates.aiMode = serverMeta.aiMode;
        }
        if (serverMeta?.cloudConsentAt !== undefined) {
          metaUpdates.cloudConsentAt = serverMeta.cloudConsentAt;
        }
        if (serverMeta?.chatStyle) {
          metaUpdates.activeStyle = serverMeta.chatStyle;
        }
        const { sessionIntent, activeDocId, documents, loadingMessages } =
          get();
        const canUseServerDocs =
          hasSupabaseConfig() || initialDocuments.length > 0;
        const nextDocuments = canUseServerDocs ? initialDocuments : documents;

        if (sessionIntent === "new") {
          set({
            ...metaUpdates,
            documents: nextDocuments,
            hasMoreDocuments: hasMore,
            loadingMessages: false,
          });
          return;
        }

        if (sessionIntent === "selected" && activeDocId) {
          const mergedDocs = mergeDocumentsWithMore(
            nextDocuments,
            documents,
            hasMore,
            activeDocId
          );
          if (mergedDocs.some((doc) => doc.id === activeDocId)) {
            const firstDocId = nextDocuments[0]?.id ?? null;
            if (
              activeDocId === firstDocId &&
              loadingMessages &&
              initialMessages !== undefined
            ) {
              set({
                ...metaUpdates,
                documents: mergedDocs,
                messages: initialMessages,
                summaryOpen: initialMessages.length === 0,
                documentCardOpen: initialMessages.length === 0,
                hasMoreDocuments: hasMore,
                hasOlderMessages: initialMessages.length === MESSAGES_PAGE_SIZE,
                loadingMessages: false,
              });
              return;
            }
            set({
              ...metaUpdates,
              documents: mergedDocs,
              hasMoreDocuments: hasMore,
            });
            return;
          }
        }

        const firstDocId = nextDocuments[0]?.id ?? null;
        if (initialMessages !== undefined) {
          set({
            ...metaUpdates,
            documents: nextDocuments,
            activeDocId: firstDocId,
            messages: initialMessages,
            summaryOpen: initialMessages.length === 0,
            documentCardOpen: initialMessages.length === 0,
            hasMoreDocuments: hasMore,
            hasOlderMessages: initialMessages.length === MESSAGES_PAGE_SIZE,
            loadingMessages: false,
            sessionIntent: "auto",
          });
          return;
        }
        set({
          ...metaUpdates,
          documents: nextDocuments,
          activeDocId: firstDocId,
          messages: [],
          summaryOpen: true,
          documentCardOpen: true,
          hasMoreDocuments: hasMore,
          hasOlderMessages: false,
          sessionIntent: "auto",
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
          let { data, error } = await supabase
            .from("dokumen")
            .select(
              "dokumen_id, nama_file, status_proses, lokasi_file, jumlah_halaman, kode_error, ringkasan, ringkasan_dibuat_pada, kategori, matkul_id, diarsipkan, versi"
            )
            .eq("user_id", userId)
            .order("dibuat_pada", { ascending: false })
            .range(from, to);

          if (error && (error.code === "42703" || error.code === "PGRST204")) {
            const fb = await supabase
              .from("dokumen")
              .select(
                "dokumen_id, nama_file, status_proses, lokasi_file, jumlah_halaman, kode_error, ringkasan, ringkasan_dibuat_pada, kategori, matkul_id, diarsipkan"
              )
              .eq("user_id", userId)
              .order("dibuat_pada", { ascending: false })
              .range(from, to);
            data = fb.data as typeof data;
            error = fb.error;
          }

          if (error) {
            console.error("Gagal memuat dokumen tambahan:", error);
            toast.error("Gagal memuat daftar dokumen berikutnya.");
            set({ loadingMoreDocs: false });
            return;
          }

          const nextDocs = ((data ?? []) as Array<Record<string, unknown>>).map(
            mapDocumentRow
          );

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
        const currentToken = get().requestToken + 1;
        set({
          sessionIntent: "selected",
          activeDocId: docId,
          loadingMessages: true,
          hasOlderMessages: false,
          requestToken: currentToken,
        });
        if (!hasSupabaseConfig()) {
          set({
            messages: [],
            summaryOpen: true,
            documentCardOpen: true,
            loadingMessages: false,
          });
          return;
        }

        try {
          const { data, error } = await fetchMessageRange(
            docId,
            0,
            MESSAGES_PAGE_SIZE - 1
          );

          if (error) {
            console.error("Gagal memuat pesan_chat:", error);
            toast.error("Gagal memuat riwayat percakapan dokumen.");
            if (
              get().activeDocId === docId &&
              get().requestToken === currentToken
            ) {
              set({ loadingMessages: false });
            }
            return;
          }

          if (
            get().activeDocId !== docId ||
            get().requestToken !== currentToken
          ) {
            return;
          }

          const rows = (data ?? []) as Array<Record<string, unknown>>;
          set({
            messages: mapMessageRows(rows),
            summaryOpen: rows.length === 0,
            documentCardOpen: rows.length === 0,
            hasOlderMessages: rows.length === MESSAGES_PAGE_SIZE,
            loadingMessages: false,
          });
        } catch (error: unknown) {
          console.error("Error saat memuat riwayat pesan_chat:", error);
          toast.error("Gagal memuat riwayat percakapan dokumen.");
          if (
            get().activeDocId === docId &&
            get().requestToken === currentToken
          ) {
            set({ loadingMessages: false });
          }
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
          const from = messages.length;
          const to = from + MESSAGES_PAGE_SIZE - 1;
          const { data, error } = await fetchMessageRange(activeDocId, from, to);

          if (error) {
            console.error("Gagal memuat pesan sebelumnya:", error);
            toast.error("Gagal memuat riwayat pesan sebelumnya.");
            set({ loadingOlderMessages: false });
            return;
          }

          if (get().activeDocId !== activeDocId) {
            return;
          }

          const rows = (data ?? []) as Array<Record<string, unknown>>;
          const older = mapMessageRows(rows);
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

      refreshProcessingDocuments: async () => {
        if (!hasSupabaseConfig()) {
          return;
        }
        const processingIds = get()
          .documents.filter((doc) => doc.status === "PROCESSING")
          .map((doc) => doc.id);
        if (processingIds.length === 0) {
          return;
        }

        const snapshots = await fetchDocumentSnapshots(processingIds);
        if (snapshots.length === 0) {
          return;
        }
        set((state) => {
          let nextDocs = state.documents;
          for (const snapshot of snapshots) {
            nextDocs = applySnapshotToDocs(nextDocs, snapshot);
          }
          return { documents: nextDocs };
        });
      },

      retryProcessDocument: async (docId, reprocess = false, bumpVersion = false) => {
        try {
          await triggerProcessDocument(docId, reprocess, bumpVersion);
          set((state) => ({
            documents: state.documents.map((doc) =>
              doc.id === docId
                ? {
                    ...doc,
                    status: "PROCESSING",
                    errorCode: null,
                    ...(bumpVersion ? { summary: null } : {}),
                  }
                : doc
            ),
          }));
          return true;
        } catch (error: unknown) {
          console.error("Gagal memicu pemrosesan dokumen:", error);
          const snapshots = await fetchDocumentSnapshots([docId]);
          if (snapshots.length > 0) {
            set((state) => ({
              documents: applySnapshotToDocs(state.documents, snapshots[0]),
            }));
          }
          toast.error(
            error instanceof AiApiError
              ? error.message
              : "Gagal memulai pemrosesan dokumen."
          );
          return false;
        }
      },

      reuploadFailedDocument: async (userId, docId, file) =>
        replacePdfHelper(userId, docId, file, false),

      updateDocumentVersion: async (userId, docId, file) =>
        replacePdfHelper(userId, docId, file, true),

      reindexDocument: async (docId) => {
        const started = await get().retryProcessDocument(docId, true);
        if (!started || !hasSupabaseConfig() || !canCallBrowserApi()) {
          return started;
        }
        try {
          await waitUntilDocumentSettled(docId, (snapshot) => {
            set((state) => ({
              documents: applySnapshotToDocs(state.documents, snapshot),
            }));
          });
          return true;
        } catch (error: unknown) {
          console.error("Gagal mengindeks ulang dokumen:", error);
          toast.error(
            error instanceof Error ? error.message : "Gagal mengindeks ulang dokumen."
          );
          return false;
        }
      },

      summarizeDocument: async (docId, regenerate) => {
        if (get().summarizing) {
          return;
        }
        set({ summarizing: true });
        try {
          const summary = await requestDocumentSummary(docId, regenerate);
          set((state) => ({
            documents: state.documents.map((doc) =>
              doc.id === docId ? { ...doc, summary } : doc
            ),
            summaryOpen: true,
          }));
          toast.success(
            summary.cached ? "Ringkasan dimuat." : "Ringkasan berhasil dibuat."
          );
        } catch (error: unknown) {
          console.error("Gagal membuat ringkasan dokumen:", error);
          toast.error(
            error instanceof AiApiError
              ? error.message
              : "Gagal membuat ringkasan dokumen."
          );
        } finally {
          set({ summarizing: false });
        }
      },

      extractDocumentTasks: async (docId) => {
        if (get().extractingTasks) {
          return false;
        }
        const doc = get().documents.find((d) => d.id === docId);
        if (!doc || doc.status !== "READY") {
          toast.error("Dokumen harus berstatus Siap sebelum ekstraksi.");
          return false;
        }
        if (doc.archived) {
          toast.error("Pulihkan dokumen dari arsip terlebih dahulu untuk mengekstrak tugas.");
          return false;
        }
        if (!canCallBrowserApi() || !hasSupabaseConfig()) {
          const { useTaskDraftStore } = await import("@/lib/stores/task-draft-store");
          useTaskDraftStore.getState().setExtractedDrafts(
            [
              {
                clientId: crypto.randomUUID(),
                title: `Ringkas & kerjakan ${doc.title}`,
                quadrant: "DECIDE",
                deadline: null,
                kind: "task",
                sourcePage: 1,
              },
            ],
            { docId, matkulId: doc.matkulId ?? null }
          );
          toast.info("Draf tugas dari PDF siap ditinjau sebelum disimpan.");
          return true;
        }

        set({ extractingTasks: true });
        try {
          const res = await extractTasksFromDocument(docId, getJakartaTodayIso());
          if (res.items.length === 0) {
            toast.info(
              res.note ??
                "Tidak ditemukan daftar tugas atau tanggal ujian eksplisit dalam dokumen ini."
            );
            return true;
          }
          const { useTaskDraftStore } = await import("@/lib/stores/task-draft-store");
          useTaskDraftStore.getState().setExtractedDrafts(
            res.items.map((item) => ({
              clientId: crypto.randomUUID(),
              title: item.title,
              quadrant: item.quadrant,
              deadline: item.deadline,
              reason: item.reason ?? undefined,
              kind: item.kind,
              sourcePage: item.source_page,
            })),
            { docId, matkulId: doc.matkulId ?? null }
          );
          toast.success(`${res.items.length} draf jadwal/tugas siap ditinjau.`);
          return true;
        } catch (error: unknown) {
          console.error("Gagal mengekstrak tugas dari PDF:", error);
          toast.error(
            error instanceof AiApiError
              ? error.message
              : "Gagal mengekstrak tugas dari dokumen."
          );
          return false;
        } finally {
          set({ extractingTasks: false });
        }
      },

      updateDocumentMetadata: async (docId, patch) => {
        const previousDocs = get().documents;
        set({
          documents: previousDocs.map((doc) =>
            doc.id === docId
              ? {
                  ...doc,
                  category: patch.category ?? doc.category,
                  matkulId:
                    patch.matkulId !== undefined ? patch.matkulId : doc.matkulId,
                }
              : doc
          ),
        });
        if (!hasSupabaseConfig()) {
          toast.success("Metadata dokumen diperbarui.");
          return true;
        }
        const supabase = createClient();
        const dbPatch: Record<string, unknown> = {};
        if (patch.category !== undefined) dbPatch.kategori = patch.category;
        if (patch.matkulId !== undefined) dbPatch.matkul_id = patch.matkulId;
        const { error } = await supabase
          .from("dokumen")
          .update(dbPatch)
          .eq("dokumen_id", docId);
        if (error) {
          console.error("Gagal memperbarui kategori/matkul dokumen:", error);
          set({ documents: previousDocs });
          toast.error("Gagal menyimpan kategori atau mata kuliah dokumen.");
          return false;
        }
        toast.success("Metadata dokumen diperbarui.");
        return true;
      },

      toggleArchiveDocument: async (docId, archive) => {
        const previousDocs = get().documents;
        const target = previousDocs.find((doc) => doc.id === docId);
        if (!target) {
          return false;
        }
        if (archive && target.status !== "READY") {
          toast.error("Hanya dokumen berstatus Siap yang dapat diarsipkan.");
          return false;
        }
        set({
          documents: previousDocs.map((doc) =>
            doc.id === docId ? { ...doc, archived: archive } : doc
          ),
        });
        if (!hasSupabaseConfig()) {
          toast.success(
            archive ? "Dokumen dipindahkan ke arsip." : "Dokumen dipulihkan ke daftar aktif."
          );
          return true;
        }
        const supabase = createClient();
        const { error } = await supabase
          .from("dokumen")
          .update({ diarsipkan: archive })
          .eq("dokumen_id", docId);
        if (error) {
          console.error("Gagal mengubah status arsip dokumen:", error);
          set({ documents: previousDocs });
          const isQuota =
            error.code === "P0001" ||
            error.message?.includes("QUOTA_EXCEEDED");
          toast.error(
            isQuota
              ? "Kuota 10 dokumen aktif sudah penuh. Arsipkan atau hapus dokumen lain sebelum memulihkan."
              : "Gagal mengubah status arsip dokumen."
          );
          return false;
        }
        toast.success(
          archive ? "Dokumen dipindahkan ke arsip." : "Dokumen dipulihkan ke daftar aktif."
        );
        void logUserActivity({
          aksi: archive ? "arsip_dokumen" : "pulihkan_dokumen",
          entitasJenis: "dokumen",
          entitasId: docId,
          ringkasan: `${archive ? "Mengarsipkan" : "Memulihkan"} dokumen "${target.title}"`,
        });
        return true;
      },

      setDocCategoryFilter: (category) => set({ docCategoryFilter: category }),
      setDocCourseFilter: (courseId) => set({ docCourseFilter: courseId }),
      setShowArchivedDocs: (show) => set({ showArchivedDocs: show }),

      toggleSummaryOpen: () => {
        set((state) => ({ summaryOpen: !state.summaryOpen }));
      },

      toggleDocumentCardOpen: () => {
        set((state) => ({ documentCardOpen: !state.documentCardOpen }));
      },

      startNewSession: () => {
        set((state) => ({
          sessionIntent: "new",
          activeDocId: null,
          messages: [],
          selectedFile: null,
          summaryOpen: true,
          documentCardOpen: true,
          loading: false,
          loadingMessages: false,
          uploadingFile: false,
          hasOlderMessages: false,
          requestToken: state.requestToken + 1,
        }));
      },

      resumeSession: () => {
        const { activeDocId, documents, sessionIntent } = get();
        if (activeDocId) {
          return;
        }
        if (sessionIntent === "new") {
          set({ sessionIntent: "auto" });
        }
        if (documents.length > 0) {
          void get().selectDocument(documents[0].id);
        }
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

      syncStylePreference: async (style, userId) => {
        const previousStyle = get().activeStyle;
        set({ activeStyle: style });
        if (!userId || userId === "demo-user" || !hasSupabaseConfig()) {
          return true;
        }
        const ok = await persistPreferencePatch(userId, { chatStyle: style });
        if (!ok) {
          set({ activeStyle: previousStyle });
          toast.error("Gagal menyinkronkan gaya penjelasan ke profil.");
          return false;
        }
        return true;
      },

      acceptCloudConsent: async (userId) => {
        const consentedAt = new Date().toISOString();
        const shouldResumeUpload = get().pendingConsentAction === "upload";
        const ok = await persistPreferencePatch(userId, {
          persetujuanCloudAiPada: consentedAt,
        });
        if (!ok) {
          toast.error("Gagal menyimpan persetujuan privasi Cloud AI.");
          return;
        }
        set({
          cloudConsentAt: consentedAt,
          cloudConsentOpen: false,
          pendingConsentAction: null,
        });
        toast.success("Persetujuan AI Cloud disimpan.");
        if (shouldResumeUpload) {
          await get().sendMessage(userId);
        }
      },

      cancelCloudConsent: () =>
        set({ cloudConsentOpen: false, pendingConsentAction: null }),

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
        const previousSnapshot = {
          activeDocId: get().activeDocId,
          messages: get().messages,
          summaryOpen: get().summaryOpen,
          documentCardOpen: get().documentCardOpen,
          sessionIntent: get().sessionIntent,
        };
        const useLiveApi = hasSupabaseConfig() && canCallBrowserApi();
        if (
          useLiveApi &&
          validated.file &&
          get().aiMode.provider === "gemini" &&
          !get().cloudConsentAt
        ) {
          set({ cloudConsentOpen: true, pendingConsentAction: "upload" });
          return;
        }
        const optimisticId = crypto.randomUUID();
        let targetDocId = activeDocId;
        let targetDocTitle =
          get().documents.find((doc) => doc.id === activeDocId)?.title ??
          validated.file?.name ??
          "Dokumen";
        let uploadSucceeded = !validated.file;

        const restoreFailedUpload = () => {
          set((state) => ({
            ...previousSnapshot,
            inputText: overrideText ? state.inputText : effectiveText,
            selectedFile: validated.file,
            loading: false,
            uploadingFile: false,
          }));
        };

        if (validated.file) {
          const optimisticFileBubble: ChatMessageItem = {
            id: optimisticId,
            role: "user",
            content:
              validated.question ||
              (!useLiveApi
                ? `Jelaskan ringkasan dari berkas ${validated.file.name}.`
                : ""),
            fileName: validated.file.name,
          };
          set((state) => ({
            loading: true,
            uploadingFile: true,
            requestToken: currentToken,
            activeDocId: null,
            messages: [optimisticFileBubble],
            inputText: overrideText ? state.inputText : "",
            selectedFile: null,
            summaryOpen: false,
            documentCardOpen: false,
            sessionIntent: "selected",
          }));
        } else {
          set({
            loading: true,
            uploadingFile: false,
            requestToken: currentToken,
          });
        }

        try {
          if (validated.file) {
            const newDocId = crypto.randomUUID();
            const storagePath = `${userId}/${newDocId}.pdf`;

            if (hasSupabaseConfig()) {
              const supabase = createClient();
              const { error: insertError } = await supabase
                .from("dokumen")
                .insert({
                  dokumen_id: newDocId,
                  user_id: userId,
                  nama_file: validated.file.name,
                  lokasi_file: storagePath,
                  ukuran_file: validated.file.size,
                });

              if (insertError) {
                console.error("Gagal menyimpan metadata dokumen:", insertError);
                const isQuota =
                  insertError.code === "P0001" ||
                  insertError.message?.includes("QUOTA_EXCEEDED");
                toast.error(
                  isQuota
                    ? "Batas maksimal 10 dokumen per akun telah tercapai."
                    : "Gagal mengunggah dokumen. Input Anda tetap aman."
                );
                restoreFailedUpload();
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
                const { error: rollbackError } = await supabase
                  .from("dokumen")
                  .delete()
                  .eq("dokumen_id", newDocId);
                if (rollbackError) {
                  console.error("Gagal rollback metadata dokumen:", rollbackError);
                }
                restoreFailedUpload();
                return;
              }
            }

            if (get().requestToken !== currentToken) {
              return;
            }

            uploadSucceeded = true;
            const newDoc: DocumentItem = {
              id: newDocId,
              title: validated.file.name,
              status: "PROCESSING",
              storagePath,
              pageCount: null,
              errorCode: null,
              summary: null,
            };
            targetDocId = newDocId;
            targetDocTitle = validated.file.name;
            set((state) => ({
              documents: [newDoc, ...state.documents],
              activeDocId: newDocId,
              uploadingFile: false,
              sessionIntent: "selected",
            }));

            void logUserActivity({
              userId,
              aksi: "unggah_dokumen",
              entitasJenis: "dokumen",
              entitasId: newDocId,
              ringkasan: `Mengunggah dokumen "${validated.file.name}"`,
            });

            if (useLiveApi) {
              const started = await get().retryProcessDocument(newDocId);
              if (!started || get().requestToken !== currentToken) {
                set({ loading: false, uploadingFile: false });
                return;
              }
              const settled = await waitUntilDocumentSettled(
                newDocId,
                (snapshot) => {
                  const normalizedSnapshot =
                    snapshot.status === "PENDING"
                      ? { ...snapshot, status: "PROCESSING" as const }
                      : snapshot;
                  set((state) => ({
                    documents: applySnapshotToDocs(
                      state.documents,
                      normalizedSnapshot
                    ),
                  }));
                }
              );
              if (get().requestToken !== currentToken) {
                return;
              }
              if (!validated.question) {
                const pageNote = settled.pageCount
                  ? ` (${settled.pageCount} halaman terindeks)`
                  : "";
                set((state) => ({
                  messages: [
                    ...state.messages,
                    {
                      id: crypto.randomUUID(),
                      role: "assistant",
                      style: state.activeStyle,
                      content: `Dokumen **${validated.file?.name ?? targetDocTitle}** selesai diproses${pageNote}. Silakan ajukan pertanyaan atau klik **Ringkas Materi** di atas.`,
                    },
                  ],
                  loading: false,
                  uploadingFile: false,
                }));
                return;
              }
            }
          }

          if (get().requestToken !== currentToken) {
            return;
          }

          if (useLiveApi) {
            if (!targetDocId) {
              toast.info("Unggah atau pilih dokumen PDF terlebih dahulu.");
              set({ loading: false, uploadingFile: false });
              return;
            }

            const currentDoc = get().documents.find(
              (doc) => doc.id === targetDocId
            );
            if (!validated.file && currentDoc && currentDoc.status !== "READY") {
              toast.error("Dokumen belum siap. Tunggu hingga status menjadi siap.");
              set({ loading: false, uploadingFile: false });
              return;
            }

            const parsed = chatRequestSchema.safeParse({
              document_id: targetDocId,
              question: validated.question,
              style: get().activeStyle,
            });
            if (!parsed.success) {
              toast.error(
                parsed.error.issues[0]?.message ?? "Pertanyaan tidak valid."
              );
              set({ loading: false, uploadingFile: false });
              return;
            }

            if (!validated.file) {
              const userBubble: ChatMessageItem = {
                id: optimisticId,
                role: "user",
                content: parsed.data.question,
                docVersion: currentDoc?.versi ?? 1,
              };
              set((state) => ({
                messages: [...state.messages, userBubble],
                inputText: overrideText ? state.inputText : "",
                selectedFile: null,
                summaryOpen: false,
                documentCardOpen: false,
              }));
            }

            try {
              const result = await sendChatQuestion(
                targetDocId,
                parsed.data.question,
                parsed.data.style
              );
              if (get().requestToken !== currentToken) {
                return;
              }
              set((state) => ({
                messages: [
                  ...state.messages,
                  {
                    id: crypto.randomUUID(),
                    role: "assistant",
                    content: result.answer,
                    sources: result.sources,
                    style: parsed.data.style,
                    docVersion: currentDoc?.versi ?? 1,
                    isInsufficientContext:
                      result.status === "insufficient_context",
                  },
                ],
                loading: false,
                uploadingFile: false,
              }));
            } catch (chatError: unknown) {
              if (
                chatError instanceof AiApiError &&
                chatError.code === "EMBED_PROVIDER_MISMATCH"
              ) {
                set((state) => ({
                  documents: state.documents.map((doc) =>
                    doc.id === targetDocId
                      ? { ...doc, errorCode: "EMBED_PROVIDER_MISMATCH" }
                      : doc
                  ),
                }));
              }
              set((state) => ({
                messages: state.messages.filter((item) => item.id !== optimisticId),
                inputText: overrideText ? state.inputText : parsed.data.question,
                loading: false,
                uploadingFile: false,
              }));
              throw chatError;
            }
            return;
          }

          const assistantBubble = buildFallbackReply(
            targetDocId,
            targetDocTitle,
            get().activeStyle
          );
          if (validated.file) {
            set((state) => ({
              messages: [...state.messages, assistantBubble],
              loading: false,
              uploadingFile: false,
            }));
          } else {
            const userBubble: ChatMessageItem = {
              id: optimisticId,
              role: "user",
              content:
                validated.question ||
                `Jelaskan ringkasan dari berkas ${targetDocTitle}.`,
            };
            set((state) => ({
              messages: [...state.messages, userBubble, assistantBubble],
              inputText: overrideText ? state.inputText : "",
              selectedFile: null,
              summaryOpen: false,
              documentCardOpen: false,
              loading: false,
              uploadingFile: false,
            }));
          }
        } catch (error: unknown) {
          console.error("Gagal memproses pesan Ruang Paham:", error);
          toast.error(
            error instanceof Error
              ? error.message
              : "Terjadi kendala saat mengirim pesan. Input Anda tetap aman."
          );
          if (!uploadSucceeded) {
            restoreFailedUpload();
            return;
          }
          set({ loading: false, uploadingFile: false });
        }
      },

      regenerateLastResponse: async () => {
        const { messages, activeDocId, documents, loading, activeStyle } = get();
        if (loading || messages.length === 0) {
          return;
        }

        const lastMessage = messages[messages.length - 1];
        if (lastMessage.role !== "assistant") {
          return;
        }

        if (hasSupabaseConfig() && canCallBrowserApi() && activeDocId) {
          const previousUserMsg = [...messages]
            .slice(0, -1)
            .reverse()
            .find((msg) => msg.role === "user");
          if (previousUserMsg) {
            const currentToken = get().requestToken + 1;
            set({ loading: true, requestToken: currentToken });
            try {
              const result = await sendChatQuestion(
                activeDocId,
                previousUserMsg.content,
                activeStyle
              );
              if (get().requestToken !== currentToken) {
                return;
              }
              const activeVersion =
                documents.find((doc) => doc.id === activeDocId)?.versi ?? 1;
              const refreshed: ChatMessageItem = {
                id: crypto.randomUUID(),
                role: "assistant",
                content: result.answer,
                sources: result.sources,
                style: activeStyle,
                docVersion: activeVersion,
                isInsufficientContext: result.status === "insufficient_context",
              };
              set((state) => ({
                messages: [...state.messages.slice(0, -1), refreshed],
                loading: false,
              }));
              toast.success("Jawaban diperbarui.");
              return;
            } catch (error: unknown) {
              console.error("Gagal memperbarui jawaban RAG:", error);
              if (
                error instanceof AiApiError &&
                error.code === "EMBED_PROVIDER_MISMATCH"
              ) {
                set((state) => ({
                  documents: state.documents.map((doc) =>
                    doc.id === activeDocId
                      ? { ...doc, errorCode: "EMBED_PROVIDER_MISMATCH" }
                      : doc
                  ),
                }));
              }
              toast.error(
                error instanceof Error
                  ? error.message
                  : "Gagal memperbarui jawaban."
              );
              set({ loading: false });
              return;
            }
          }
        }

        const targetDocTitle =
          documents.find((doc) => doc.id === activeDocId)?.title ?? "Dokumen";
        const refreshed = buildFallbackReply(
          activeDocId,
          targetDocTitle,
          activeStyle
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
              toast.error("Gagal menghapus berkas dari penyimpanan.");
              return;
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
              summaryOpen: wasActive ? true : state.summaryOpen,
              documentCardOpen: wasActive ? true : state.documentCardOpen,
              sessionIntent: wasActive ? "new" : state.sessionIntent,
            };
          });
          toast.success(`Dokumen "${doc.title}" berhasil dihapus.`);
          void logUserActivity({
            userId,
            aksi: "hapus_dokumen",
            entitasJenis: "dokumen",
            entitasId: doc.id,
            ringkasan: `Menghapus dokumen "${doc.title}"`,
          });
        } catch (error: unknown) {
          console.error("Error saat menghapus dokumen:", error);
          toast.error("Gagal menghapus dokumen. Silakan coba lagi.");
        }
      },
    }),
    {
      name: "pahamin-chat-style",
      storage: createJSONStorage(() => safeLocalStorage),
      partialize: (state) => ({
        activeStyle: state.activeStyle,
        docCategoryFilter: state.docCategoryFilter,
        docCourseFilter: state.docCourseFilter,
        showArchivedDocs: state.showArchivedDocs,
      }),
    }
  )
);
