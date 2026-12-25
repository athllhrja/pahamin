"use client";

import { useState } from "react";
import {
  AlertTriangle,
  BookOpenText,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Loader2,
  RefreshCw,
} from "lucide-react";
import {
  mapDocumentErrorCode,
  type DocumentStatus,
  type SummaryData,
} from "@/lib/ai/client";
import { cn } from "@/lib/utils";

interface DocumentStatusBannerProps {
  title: string;
  status: DocumentStatus;
  pageCount?: number | null;
  errorCode?: string | null;
  summary?: SummaryData | null;
  summarizing: boolean;
  summaryOpen?: boolean;
  compactMode?: boolean;
  onRetryProcess: () => void;
  onSummarize: (regenerate: boolean) => void;
  onToggleSummary?: () => void;
}

export function DocumentStatusBanner({
  title,
  status,
  pageCount,
  errorCode,
  summary,
  summarizing,
  summaryOpen: controlledSummaryOpen,
  compactMode = false,
  onRetryProcess,
  onSummarize,
  onToggleSummary,
}: DocumentStatusBannerProps) {
  const [localSummaryOpen, setLocalSummaryOpen] = useState(true);
  const summaryOpen = controlledSummaryOpen ?? localSummaryOpen;
  const handleToggleSummary =
    onToggleSummary ?? (() => setLocalSummaryOpen((prev) => !prev));

  return (
    <div className="ui-enter z-10 mt-3 flex w-full max-w-3xl flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#e5e7eb] bg-white px-4 py-2.5 shadow-xs transition-[border-color,box-shadow] duration-200 dark:border-border dark:bg-card">
        <div className="flex min-w-0 items-center gap-2.5">
          {status === "READY" && (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          )}
          {status === "PROCESSING" && (
            <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#2563eb]" />
          )}
          {(status === "PENDING" || status === "FAILED") && (
            <AlertTriangle
              className={`h-4 w-4 shrink-0 ${
                status === "FAILED" ? "text-red-600" : "text-amber-600"
              }`}
            />
          )}
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-[#111827] dark:text-foreground">
              {title}
            </p>
            <p className="text-[11px] text-[#6b7280] dark:text-muted-foreground">
              {status === "READY" &&
                `Siap untuk tanya jawab${
                  pageCount ? ` (${pageCount} halaman terindeks)` : ""
                }`}
              {status === "PROCESSING" &&
                "Sedang mengekstrak teks dan membuat embedding RAG…"}
              {status === "PENDING" && "Menunggu pemrosesan dokumen."}
              {status === "FAILED" && mapDocumentErrorCode(errorCode)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {status === "PENDING" && (
            <button
              type="button"
              onClick={onRetryProcess}
              className="cursor-pointer rounded-full bg-[#2563eb] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#1d4ed8] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              Proses sekarang
            </button>
          )}
          {status === "FAILED" && (
            <button
              type="button"
              onClick={onRetryProcess}
              className="flex cursor-pointer items-center gap-1 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100 focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none dark:border-red-800/60 dark:bg-red-950/50 dark:text-red-300 dark:hover:bg-red-950/70"
            >
              <RefreshCw className="h-3 w-3" />
              <span>Coba lagi</span>
            </button>
          )}
          {status === "READY" && (
            <>
              <button
                type="button"
                disabled={summarizing}
                onClick={() => onSummarize(Boolean(summary))}
                className="flex cursor-pointer items-center gap-1.5 rounded-full border border-[#dbeafe] bg-[#eff6ff] px-3 py-1.5 text-xs font-semibold text-[#2563eb] transition hover:bg-[#dbeafe] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none disabled:opacity-60 dark:border-border dark:bg-accent dark:text-foreground dark:hover:bg-accent/80"
              >
                {summarizing ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <BookOpenText className="h-3.5 w-3.5" />
                )}
                <span>
                  {summary ? "Buat Ulang Ringkasan" : "Ringkas Materi"}
                </span>
              </button>
              {summary && (
                <button
                  type="button"
                  onClick={handleToggleSummary}
                  aria-label="Toggle ringkasan"
                  className="flex cursor-pointer items-center gap-1 rounded-full border border-[#e5e7eb] px-2.5 py-1.5 text-xs font-medium text-[#4b5563] transition hover:bg-[#f3f4f6] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none dark:border-border dark:text-muted-foreground dark:hover:bg-accent"
                >
                  {summaryOpen ? (
                    <>
                      <ChevronUp className="h-3.5 w-3.5" />
                      <span>Tutup</span>
                    </>
                  ) : (
                    <>
                      <ChevronDown className="h-3.5 w-3.5" />
                      <span>Lihat Ringkasan</span>
                    </>
                  )}
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {status === "READY" && summary && summaryOpen && (
        <div
          className={cn(
            "ui-pop rounded-2xl border border-[#dbeafe] bg-white p-4 text-xs shadow-xs dark:border-border dark:bg-card",
            compactMode && "max-h-48 overflow-y-auto overscroll-contain"
          )}
        >
          <div className="mb-1.5 flex items-center justify-between">
            <span className="font-semibold text-[#1e40af] dark:text-primary">
              Ringkasan Materi
            </span>
            <span className="rounded-full bg-[#eff6ff] px-2 py-0.5 text-[10px] font-medium text-[#2563eb] dark:bg-accent dark:text-foreground">
              {summary.cached ? "Tersimpan" : "Baru dibuat"}
            </span>
          </div>
          <p className="leading-relaxed text-[#374151] dark:text-foreground">{summary.summary}</p>
          {summary.key_points.length > 0 && (
            <ul className="mt-2 list-disc space-y-1 pl-4 text-[#4b5563] dark:text-muted-foreground">
              {summary.key_points.map((point, index) => (
                <li key={`${index}-${point.slice(0, 16)}`}>{point}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
