"use client";

import { useRef } from "react";
import {
  BookOpenText,
  ChevronDown,
  ChevronUp,
  Loader2,
  RefreshCw,
  Upload,
} from "lucide-react";
import type { DocumentStatus, SummaryData } from "@/lib/ai/client";

interface DocumentStatusActionsProps {
  status: DocumentStatus;
  archived: boolean;
  permanentFailure: boolean;
  needsReindex: boolean;
  reuploading: boolean;
  summarizing: boolean;
  summary?: SummaryData | null;
  summaryOpen: boolean;
  onRetryProcess: () => void;
  onReuploadPdf?: (file: File) => void;
  onReindexDocument?: () => void;
  onSummarize: (regenerate: boolean) => void;
  onToggleSummary: () => void;
}

export function DocumentStatusActions({
  status,
  archived,
  permanentFailure,
  needsReindex,
  reuploading,
  summarizing,
  summary,
  summaryOpen,
  onRetryProcess,
  onReuploadPdf,
  onReindexDocument,
  onSummarize,
  onToggleSummary,
}: DocumentStatusActionsProps) {
  const reuploadInputRef = useRef<HTMLInputElement>(null);

  return (
    <>
      {status === "PENDING" && (
        <button
          type="button"
          onClick={onRetryProcess}
          className="min-h-11 cursor-pointer rounded-full bg-[#2563eb] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#1d4ed8] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:ring-offset-2 focus-visible:outline-none md:min-h-0 md:px-3 md:py-1.5"
        >
          Proses sekarang
        </button>
      )}
      {status === "FAILED" && permanentFailure && onReuploadPdf && (
        <>
          <input
            ref={reuploadInputRef}
            type="file"
            accept="application/pdf"
            aria-label="Pilih berkas PDF pengganti"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) onReuploadPdf(file);
              event.target.value = "";
            }}
          />
          <button
            type="button"
            disabled={reuploading}
            onClick={() => reuploadInputRef.current?.click()}
            className="flex min-h-11 cursor-pointer items-center gap-1 rounded-full border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100 focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none disabled:opacity-60 md:min-h-0 md:px-3 md:py-1.5 dark:border-red-800/60 dark:bg-red-950/50 dark:text-red-300"
          >
            {reuploading ? (
              <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
            ) : (
              <Upload className="h-3 w-3" aria-hidden="true" />
            )}
            <span>{reuploading ? "Mengunggah…" : "Unggah ulang PDF valid"}</span>
          </button>
        </>
      )}
      {status === "FAILED" && !permanentFailure && (
        <button
          type="button"
          onClick={onRetryProcess}
          className="flex min-h-11 cursor-pointer items-center gap-1 rounded-full border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100 focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none md:min-h-0 md:px-3 md:py-1.5 dark:border-red-800/60 dark:bg-red-950/50 dark:text-red-300"
        >
          <RefreshCw className="h-3 w-3" aria-hidden="true" />
          <span>Coba lagi</span>
        </button>
      )}
      {needsReindex && onReindexDocument && (
        <button
          type="button"
          onClick={onReindexDocument}
          className="flex min-h-11 cursor-pointer items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-800 transition hover:bg-amber-100 focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none md:min-h-0 md:px-3 md:py-1.5 dark:border-amber-800/60 dark:bg-amber-950/50 dark:text-amber-300"
        >
          <RefreshCw className="h-3 w-3" aria-hidden="true" />
          <span>Indeks ulang</span>
        </button>
      )}
      {status === "READY" && (
        <>
          {!archived && (
            <button
              type="button"
              disabled={summarizing}
              onClick={() => onSummarize(Boolean(summary))}
              className="flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-[#dbeafe] bg-[#eff6ff] px-3.5 py-2 text-xs font-semibold text-[#2563eb] transition hover:bg-[#dbeafe] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none disabled:opacity-60 md:min-h-0 md:px-3 md:py-1.5 dark:border-border dark:bg-accent dark:text-foreground"
            >
              {summarizing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <BookOpenText className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{summary ? "Buat Ulang Ringkasan" : "Ringkas Materi"}</span>
            </button>
          )}
          {summary && (
            <button
              type="button"
              onClick={onToggleSummary}
              aria-expanded={summaryOpen}
              aria-label="Toggle ringkasan"
              className="flex min-h-11 cursor-pointer items-center gap-1 rounded-full border border-[#e5e7eb] px-3 py-2 text-xs font-medium text-[#4b5563] transition hover:bg-[#f3f4f6] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none md:min-h-0 md:px-2.5 md:py-1.5 dark:border-border dark:text-muted-foreground dark:hover:bg-accent"
            >
              {summaryOpen ? (
                <>
                  <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Tutup</span>
                </>
              ) : (
                <>
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Lihat Ringkasan</span>
                </>
              )}
            </button>
          )}
        </>
      )}
    </>
  );
}
