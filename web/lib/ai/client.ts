import type { ExplanationMode } from "../schemas/ruang-paham";

export type AiProviderMode = "ollama" | "gemini";

export interface AiModeInfo {
  provider: AiProviderMode;
  model: string;
}

export type DocumentStatus = "PENDING" | "PROCESSING" | "READY" | "FAILED";

export interface SourceItem {
  potongan_id: string;
  halaman: number;
  cuplikan?: string;
}

export interface SummaryData {
  summary: string;
  key_points: string[];
  generated_at: string;
  cached: boolean;
}

export interface ChatApiResponse {
  status: "success" | "insufficient_context";
  answer: string;
  sources: SourceItem[];
}

export class AiApiError extends Error {
  statusCode: number;
  code: string;

  constructor(statusCode: number, code: string, message: string) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}

export function normalizeDocumentStatus(raw: unknown): DocumentStatus {
  if (
    raw === "PENDING" ||
    raw === "PROCESSING" ||
    raw === "READY" ||
    raw === "FAILED"
  ) {
    return raw;
  }
  return "PENDING";
}

const PERMANENT_PDF_ERROR_CODES = new Set([
  "INVALID_PDF",
  "CORRUPT",
  "ENCRYPTED",
  "EMPTY",
  "NO_TEXT",
  "FILE_TOO_LARGE",
]);

export function isPermanentPdfErrorCode(
  code: string | null | undefined
): boolean {
  return Boolean(code && PERMANENT_PDF_ERROR_CODES.has(code.toUpperCase()));
}

export function mapDocumentErrorCode(code: string | null | undefined): string {
  switch (code) {
    case "INVALID_PDF":
    case "CORRUPT":
      return "Berkas PDF tidak valid atau rusak. Unggah ulang berkas PDF yang valid.";
    case "ENCRYPTED":
      return "Berkas PDF terenkripsi dan tidak dapat diproses. Unggah PDF tanpa kata sandi.";
    case "EMPTY":
      return "Berkas PDF tidak memiliki halaman. Unggah berkas PDF yang berisi teks.";
    case "NO_TEXT":
      return "Dokumen tidak memiliki cukup teks (kemungkinan hasil pindai). Unggah PDF dengan teks yang dapat diseleksi.";
    case "FILE_TOO_LARGE":
      return "Ukuran berkas PDF melebihi batas 5 MB.";
    case "FILE_REUPLOAD_REQUIRED":
      return "Berkas lama sudah dihapus karena gagal validasi. Unggah ulang berkas PDF yang valid.";
    case "DOCUMENT_ALREADY_PROCESSING":
      return "Dokumen sedang diproses atau sudah selesai diindeks.";
    case "DOCUMENT_ARCHIVED":
      return "Dokumen sedang diarsipkan. Pulihkan dokumen terlebih dahulu untuk melanjutkan.";
    case "ARCHIVE_QUOTA_EXCEEDED":
      return "Total dokumen aktif dan arsip telah mencapai batas maksimal 30 dokumen.";
    case "ARCHIVE_REQUIRES_READY":
      return "Hanya dokumen berstatus Siap yang dapat diarsipkan.";
    case "EMBED_PROVIDER_MISMATCH":
      return "Model AI embedding berubah sejak dokumen ini diindeks. Klik Indeks ulang untuk menyinkronkan.";
    case "TIMEOUT":
      return "Pemrosesan dokumen melewati batas waktu. Silakan coba lagi.";
    case "UPSTREAM_UNAVAILABLE":
      return "Layanan AI atau penyimpanan sedang tidak tersedia. Silakan coba lagi.";
    default:
      return "Pemrosesan dokumen gagal.";
  }
}

export function parseSavedSummary(
  raw: unknown,
  generatedAt?: unknown
): SummaryData | null {
  if (typeof raw !== "string" || !raw.trim()) {
    return null;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "summary" in parsed &&
      "key_points" in parsed &&
      typeof (parsed as { summary: unknown }).summary === "string" &&
      Array.isArray((parsed as { key_points: unknown }).key_points)
    ) {
      const points = (parsed as { key_points: unknown[] }).key_points.filter(
        (item): item is string => typeof item === "string"
      );
      return {
        summary: (parsed as { summary: string }).summary,
        key_points: points,
        generated_at:
          typeof generatedAt === "string" ? generatedAt : new Date().toISOString(),
        cached: true,
      };
    }
  } catch {
    return null;
  }
  return null;
}

async function postAiEndpoint<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  let payload: unknown;
  try {
    payload = await response.json();
  } catch (error) {
    console.error("gagal membaca respons JSON AI", error);
    throw new AiApiError(
      response.status,
      "UPSTREAM_UNAVAILABLE",
      "Respons layanan AI tidak valid."
    );
  }

  if (!response.ok) {
    const errObj =
      typeof payload === "object" && payload !== null
        ? (payload as { code?: unknown; message?: unknown })
        : {};
    const code =
      typeof errObj.code === "string" ? errObj.code : "INTERNAL_ERROR";
    const message =
      typeof errObj.message === "string"
        ? errObj.message
        : "Terjadi kesalahan saat memanggil layanan AI.";
    throw new AiApiError(response.status, code, message);
  }

  return payload as T;
}

export function triggerProcessDocument(
  documentId: string,
  reprocess = false,
  bumpVersion = false
) {
  return postAiEndpoint<{ document_id: string; status: string }>(
    "/api/ai/process",
    { document_id: documentId, reprocess, bump_version: bumpVersion }
  );
}

export function requestDocumentSummary(
  documentId: string,
  regenerate: boolean
) {
  return postAiEndpoint<SummaryData>(`/api/ai/summary/${documentId}`, {
    regenerate,
  });
}

export function sendChatQuestion(
  documentId: string,
  question: string,
  style: ExplanationMode = "santai"
) {
  return postAiEndpoint<ChatApiResponse>("/api/ai/chat", {
    document_id: documentId,
    question,
    style,
  });
}

export interface ExtractedPdfTaskItem {
  title: string;
  quadrant: "DO" | "DECIDE" | "DELEGATE" | "DELETE";
  deadline: string | null;
  kind: "task" | "exam";
  source_page: number;
  reason?: string | null;
}

export interface ExtractTasksApiResponse {
  document_id: string;
  status: "draft";
  persisted: false;
  items: ExtractedPdfTaskItem[];
  note?: string | null;
}

export function extractTasksFromDocument(documentId: string, today?: string) {
  return postAiEndpoint<ExtractTasksApiResponse>(
    `/api/ai/extract-tasks/${documentId}`,
    today ? { today, timezone: "Asia/Jakarta" } : {}
  );
}

export interface TaskRecommendDraft {
  task_id: string;
  recommended_quadrant: "DO" | "DECIDE" | "DELEGATE" | "DELETE";
  suggested_order: number;
  reason: string;
}

export interface TaskRecommendApiResponse {
  status: "draft";
  persisted: false;
  source: "ai" | "local";
  recommendations: TaskRecommendDraft[];
  note?: string | null;
}

export function requestTaskRecommendations(payload: {
  tasks: Array<{
    task_id: string;
    title: string;
    current_quadrant: "DO" | "DECIDE" | "DELEGATE" | "DELETE";
    deadline: string | null;
    estimasi_menit?: number | null;
    prerequisite_title?: string | null;
    prerequisite_done?: boolean;
    status?: "TODO" | "IN_PROGRESS";
  }>;
  exams: Array<{ title: string; date: string; course_name?: string | null }>;
  today: string;
}) {
  return postAiEndpoint<TaskRecommendApiResponse>("/api/tasks/recommend", {
    ...payload,
    timezone: "Asia/Jakarta",
  });
}
