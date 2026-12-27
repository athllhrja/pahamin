import {
  mapDocumentErrorCode,
  normalizeDocumentStatus,
  parseSavedSummary,
  type DocumentStatus,
  type SourceItem,
  type SummaryData,
} from "@/lib/ai/client";
import type { ChatMessageItem } from "@/lib/stores/ruang-paham-store";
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
  versi?: number;
}

export function mapChatRows(
  rows: Array<{
    pesan_id: unknown;
    peran: unknown;
    isi: unknown;
    sumber: unknown;
    versi_dokumen?: unknown;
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
      docVersion: typeof row.versi_dokumen === "number" ? row.versi_dokumen : 1,
      isInsufficientContext:
        role === "assistant" &&
        content === INSUFFICIENT_CONTEXT_TEXT &&
        (!sources || sources.length === 0),
    };
  });
}

export async function fetchDocumentSnapshots(
  docIds: string[]
): Promise<DocumentStatusSnapshot[]> {
  if (docIds.length === 0) {
    return [];
  }

  const supabase = createClient();
  let { data, error } = await supabase
    .from("dokumen")
    .select(
      "dokumen_id, status_proses, jumlah_halaman, kode_error, ringkasan, ringkasan_dibuat_pada, versi"
    )
    .in("dokumen_id", docIds);

  if (error && (error.code === "42703" || error.code === "PGRST204")) {
    const fallback = await supabase
      .from("dokumen")
      .select(
        "dokumen_id, status_proses, jumlah_halaman, kode_error, ringkasan, ringkasan_dibuat_pada"
      )
      .in("dokumen_id", docIds);
    data = fallback.data as typeof data;
    error = fallback.error;
  }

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
    versi: typeof row.versi === "number" ? row.versi : undefined,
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
