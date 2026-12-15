import {
  mapDocumentErrorCode,
  normalizeDocumentStatus,
  parseSavedSummary,
  type DocumentStatus,
  type SourceItem,
  type SummaryData,
} from "@/lib/ai/client";
import type { SidebarDocumentItem } from "@/components/layout/app-sidebar";
import type { ChatMessageItem } from "@/components/ruang-paham/chat-workspace";
import { MAX_UPLOAD_BYTES } from "@/lib/schemas/ruang-paham";
import { createClient } from "@/lib/supabase/client";

const INSUFFICIENT_CONTEXT_TEXT =
  "Informasi tersebut tidak ditemukan dalam materi.";
const POLL_INTERVAL_MS = 2000;
const MAX_POLL_ATTEMPTS = 60;

export interface DocumentStatusSnapshot {
  id: string;
  status: DocumentStatus;
  pageCount: number | null;
  errorCode: string | null;
  summary: SummaryData | null;
}

export function mapChatRows(
  rows: Array<{
    pesan_id: unknown;
    peran: unknown;
    isi: unknown;
    sumber: unknown;
  }>
): ChatMessageItem[] {
  return rows.map((row) => {
    const role = row.peran === "user" ? "user" : "assistant";
    const content = String(row.isi ?? "");
    const sources = Array.isArray(row.sumber)
      ? (row.sumber as SourceItem[])
      : undefined;
    return {
      id: String(row.pesan_id),
      role,
      content,
      sources,
      isInsufficientContext:
        role === "assistant" &&
        content === INSUFFICIENT_CONTEXT_TEXT &&
        (!sources || sources.length === 0),
    };
  });
}

export async function loadDocumentMessages(
  docId: string
): Promise<ChatMessageItem[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("pesan_chat")
    .select("pesan_id, peran, isi, sumber")
    .eq("dokumen_id", docId)
    .order("urutan", { ascending: true });

  if (error) {
    console.error("gagal memuat riwayat chat dokumen", error);
    throw new Error("Gagal memuat riwayat percakapan dokumen.");
  }

  return data ? mapChatRows(data) : [];
}

export async function uploadPdfAndCreateRecord(
  userId: string,
  file: File
): Promise<SidebarDocumentItem> {
  if (file.type !== "application/pdf") {
    throw new Error("Hanya berkas berformat PDF yang didukung.");
  }
  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    throw new Error("Ukuran berkas PDF harus antara 1 byte hingga 5 MB.");
  }

  const supabase = createClient();
  const newDocId = crypto.randomUUID();
  const storagePath = `${userId}/${newDocId}.pdf`;

  const { error: insertError } = await supabase.from("dokumen").insert({
    dokumen_id: newDocId,
    user_id: userId,
    nama_file: file.name,
    lokasi_file: storagePath,
    ukuran_file: file.size,
  });

  if (insertError) {
    console.error("gagal menyimpan metadata dokumen", insertError);
    const isQuota =
      insertError.code === "P0001" ||
      insertError.message.includes("QUOTA_EXCEEDED");
    throw new Error(
      isQuota
        ? "Batas maksimal 10 dokumen per akun telah tercapai."
        : `Gagal menyimpan metadata dokumen (${insertError.message}).`
    );
  }

  const { error: uploadError } = await supabase.storage
    .from("dokumen-pdf")
    .upload(storagePath, file, { contentType: "application/pdf" });

  if (uploadError) {
    console.error("gagal mengunggah berkas PDF ke Storage", uploadError);
    const { error: rollbackError } = await supabase
      .from("dokumen")
      .delete()
      .eq("dokumen_id", newDocId);
    if (rollbackError) {
      console.error("gagal rollback metadata dokumen", rollbackError);
    }
    throw new Error("Gagal mengunggah berkas PDF ke penyimpanan.");
  }

  return {
    id: newDocId,
    title: file.name,
    status: "PENDING",
    pageCount: null,
    errorCode: null,
    summary: null,
  };
}

export async function removeDocumentAndStorage(
  userId: string,
  docId: string
): Promise<void> {
  const supabase = createClient();
  const storagePath = `${userId}/${docId}.pdf`;

  const { error: storageError } = await supabase.storage
    .from("dokumen-pdf")
    .remove([storagePath]);

  if (storageError) {
    console.error("gagal menghapus file PDF dari Storage", storageError);
    throw new Error("Gagal menghapus berkas dari penyimpanan.");
  }

  const { error: deleteError } = await supabase
    .from("dokumen")
    .delete()
    .eq("dokumen_id", docId);

  if (deleteError) {
    console.error("gagal menghapus metadata dokumen", deleteError);
    throw new Error("Gagal menghapus dokumen.");
  }
}

export async function fetchDocumentSnapshots(
  docIds: string[]
): Promise<DocumentStatusSnapshot[]> {
  if (docIds.length === 0) {
    return [];
  }

  const supabase = createClient();
  const { data, error } = await supabase
    .from("dokumen")
    .select(
      "dokumen_id, status_proses, jumlah_halaman, kode_error, ringkasan, ringkasan_dibuat_pada"
    )
    .in("dokumen_id", docIds);

  if (error) {
    console.error("gagal memeriksa status dokumen", error);
    return [];
  }

  return (data ?? []).map((row) => ({
    id: String(row.dokumen_id),
    status: normalizeDocumentStatus(row.status_proses),
    pageCount:
      typeof row.jumlah_halaman === "number" ? row.jumlah_halaman : null,
    errorCode: typeof row.kode_error === "string" ? row.kode_error : null,
    summary: parseSavedSummary(row.ringkasan, row.ringkasan_dibuat_pada),
  }));
}

export async function waitUntilDocumentSettled(
  docId: string,
  onSnapshot: (snapshot: DocumentStatusSnapshot) => void
): Promise<DocumentStatusSnapshot> {
  for (let attempt = 0; attempt < MAX_POLL_ATTEMPTS; attempt += 1) {
    const snapshots = await fetchDocumentSnapshots([docId]);
    const current = snapshots[0];
    if (current) {
      onSnapshot(current);
      if (current.status === "READY") {
        return current;
      }
      if (current.status === "FAILED") {
        throw new Error(mapDocumentErrorCode(current.errorCode));
      }
    }
    await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
  }
  throw new Error(
    "Pemrosesan dokumen masih berlangsung. Periksa status di sidebar."
  );
}
