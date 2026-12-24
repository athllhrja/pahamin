import type { ExplanationMode } from "../schemas/ruang-paham";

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

export function mapDocumentErrorCode(code: string | null | undefined): string {
  switch (code) {
    case "INVALID_PDF":
    case "CORRUPT":
      return "Berkas PDF tidak valid atau rusak.";
    case "ENCRYPTED":
      return "Berkas PDF terenkripsi dan tidak dapat diproses.";
    case "EMPTY":
      return "Berkas PDF tidak memiliki halaman.";
    case "NO_TEXT":
      return "Dokumen tidak memiliki cukup teks (kemungkinan hasil pindai).";
    case "FILE_TOO_LARGE":
      return "Ukuran berkas PDF melebihi batas 5 MB.";
    case "TIMEOUT":
      return "Pemrosesan dokumen melewati batas waktu. Silakan coba lagi.";
    case "UPSTREAM_UNAVAILABLE":
      return "Layanan AI lokal atau penyimpanan sedang tidak tersedia.";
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

export function triggerProcessDocument(documentId: string) {
  return postAiEndpoint<{ document_id: string; status: string }>(
    "/api/ai/process",
    { document_id: documentId }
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
