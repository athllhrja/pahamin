"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import type { SidebarDocumentItem } from "@/components/layout/app-sidebar";
import type { ChatMessageItem } from "@/components/ruang-paham/chat-message-list";
import type { ExplanationMode } from "@/components/ruang-paham/chat-workspace";
import {
  AiApiError,
  mapDocumentErrorCode,
  requestDocumentSummary,
  sendChatQuestion,
  triggerProcessDocument,
} from "@/lib/ai/client";
import {
  fetchDocumentSnapshots,
  loadDocumentMessages,
  removeDocumentAndStorage,
  uploadPdfAndCreateRecord,
  waitUntilDocumentSettled,
  type DocumentStatusSnapshot,
} from "@/lib/ai/ruang-paham-actions";
import { chatRequestSchema } from "@/lib/schemas/ruang-paham";

interface UseRuangPahamOptions {
  userId: string;
  initialDocuments: SidebarDocumentItem[];
  initialMessages: ChatMessageItem[];
}

export function useRuangPaham({
  userId,
  initialDocuments,
  initialMessages,
}: UseRuangPahamOptions) {
  const [documents, setDocuments] =
    useState<SidebarDocumentItem[]>(initialDocuments);
  const [activeDocId, setActiveDocId] = useState<string | null>(
    initialDocuments[0]?.id ?? null
  );
  const [messages, setMessages] = useState<ChatMessageItem[]>(initialMessages);
  const [loading, setLoading] = useState(false);
  const [summarizing, setSummarizing] = useState(false);
  const [activeStyle, setActiveStyle] = useState<ExplanationMode>("santai");

  const activeDoc =
    documents.find((item) => item.id === activeDocId) ?? null;

  const applySnapshot = useCallback((snapshot: DocumentStatusSnapshot) => {
    setDocuments((prev) =>
      prev.map((doc) => {
        if (doc.id !== snapshot.id) return doc;
        if (doc.status === "PROCESSING" && snapshot.status === "READY") {
          toast.success(`"${doc.title}" siap untuk tanya jawab!`);
        } else if (
          doc.status === "PROCESSING" &&
          snapshot.status === "FAILED"
        ) {
          toast.error(mapDocumentErrorCode(snapshot.errorCode));
        }
        return {
          ...doc,
          status: snapshot.status,
          pageCount: snapshot.pageCount,
          errorCode: snapshot.errorCode,
          summary: snapshot.summary ?? doc.summary,
        };
      })
    );
  }, []);

  useEffect(() => {
    if (userId === "demo-user") return;
    const processingIds = documents
      .filter((doc) => doc.status === "PROCESSING")
      .map((doc) => doc.id);
    if (processingIds.length === 0) return;

    const timer = setInterval(() => {
      void fetchDocumentSnapshots(processingIds).then((snapshots) => {
        snapshots.forEach(applySnapshot);
      });
    }, 2000);

    return () => clearInterval(timer);
  }, [documents, userId, applySnapshot]);

  const handleSelectDoc = async (docId: string) => {
    setActiveDocId(docId);
    try {
      const loaded = await loadDocumentMessages(docId);
      setMessages(loaded);
    } catch (error) {
      console.error("gagal memilih dokumen", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Gagal memuat riwayat percakapan dokumen."
      );
    }
  };

  const handleDeleteDoc = async (docId: string) => {
    try {
      await removeDocumentAndStorage(userId, docId);
      setDocuments((prev) => prev.filter((item) => item.id !== docId));
      if (activeDocId === docId) {
        setActiveDocId(null);
        setMessages([]);
      }
      toast.success("Dokumen dihapus.");
    } catch (error) {
      console.error("gagal menghapus dokumen", error);
      toast.error(
        error instanceof Error ? error.message : "Gagal menghapus dokumen."
      );
    }
  };

  const handleProcessDoc = async (docId: string): Promise<boolean> => {
    try {
      await triggerProcessDocument(docId);
      setDocuments((prev) =>
        prev.map((doc) =>
          doc.id === docId
            ? { ...doc, status: "PROCESSING", errorCode: null }
            : doc
        )
      );
      return true;
    } catch (error) {
      console.error("gagal memicu pemrosesan dokumen", error);
      const snapshots = await fetchDocumentSnapshots([docId]);
      snapshots.forEach(applySnapshot);
      toast.error(
        error instanceof AiApiError
          ? error.message
          : "Gagal memulai pemrosesan dokumen."
      );
      return false;
    }
  };

  const handleSummarize = async (regenerate: boolean) => {
    if (!activeDocId) return;
    setSummarizing(true);
    try {
      const summary = await requestDocumentSummary(activeDocId, regenerate);
      setDocuments((prev) =>
        prev.map((doc) =>
          doc.id === activeDocId ? { ...doc, summary } : doc
        )
      );
      toast.success(
        summary.cached ? "Ringkasan dimuat." : "Ringkasan berhasil dibuat."
      );
    } catch (error) {
      console.error("gagal membuat ringkasan dokumen", error);
      toast.error(
        error instanceof AiApiError
          ? error.message
          : "Gagal membuat ringkasan dokumen."
      );
    } finally {
      setSummarizing(false);
    }
  };

  const handleSend = async (question: string, file: File | null) => {
    if (userId === "demo-user") {
      toast.error(
        "Mode demo aktif. Konfigurasikan web/.env.local untuk memakai Supabase dan AI RAG."
      );
      return;
    }

    let targetDocId = activeDocId;
    setLoading(true);

    try {
      if (file) {
        const createdDoc = await uploadPdfAndCreateRecord(userId, file);
        setDocuments((prev) => [createdDoc, ...prev]);
        setActiveDocId(createdDoc.id);
        setMessages([]);
        targetDocId = createdDoc.id;

        const started = await handleProcessDoc(createdDoc.id);
        if (!started) {
          return;
        }
        if (!question) {
          toast.info("PDF diunggah. Sedang memproses halaman dan embedding...");
          return;
        }
        await waitUntilDocumentSettled(createdDoc.id, applySnapshot);
      }

      if (!targetDocId) {
        toast.info("Unggah atau pilih dokumen PDF terlebih dahulu.");
        return;
      }

      const targetDoc = documents.find((doc) => doc.id === targetDocId);
      if (!file && targetDoc && targetDoc.status !== "READY") {
        toast.error("Dokumen belum siap. Tunggu hingga status menjadi siap.");
        return;
      }

      const parsed = chatRequestSchema.safeParse({
        document_id: targetDocId,
        question,
      });
      if (!parsed.success) {
        toast.error(
          parsed.error.issues[0]?.message ?? "Pertanyaan tidak valid."
        );
        return;
      }

      const optimisticId = crypto.randomUUID();
      setMessages((prev) => [
        ...prev,
        {
          id: optimisticId,
          role: "user",
          content: parsed.data.question,
          fileName: file?.name,
        },
      ]);

      try {
        const result = await sendChatQuestion(
          targetDocId,
          parsed.data.question
        );
        setMessages((prev) => [
          ...prev,
          {
            id: crypto.randomUUID(),
            role: "assistant",
            content: result.answer,
            sources: result.sources,
            isInsufficientContext: result.status === "insufficient_context",
          },
        ]);
      } catch (chatError) {
        setMessages((prev) => prev.filter((item) => item.id !== optimisticId));
        throw chatError;
      }
    } catch (error) {
      console.error("gagal memproses permintaan Ruang Paham", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Terjadi kendala saat memproses permintaan."
      );
    } finally {
      setLoading(false);
    }
  };

  const resetSession = () => {
    setActiveDocId(null);
    setMessages([]);
  };

  return {
    documents,
    activeDocId,
    activeDoc,
    messages,
    loading,
    summarizing,
    activeStyle,
    setActiveStyle,
    handleSelectDoc,
    handleDeleteDoc,
    handleProcessDoc,
    handleSummarize,
    handleSend,
    resetSession,
  };
}
