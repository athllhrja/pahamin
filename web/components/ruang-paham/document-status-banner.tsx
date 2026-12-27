"use client";

import { useRef, useState } from "react";
import {
  AlertTriangle,
  BookOpenText,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Loader2,
  RefreshCw,
  Upload,
} from "lucide-react";
import { DocumentMetaControls } from "@/components/ruang-paham/document-meta-controls";
import {
  isPermanentPdfErrorCode,
  mapDocumentErrorCode,
  type DocumentStatus,
  type SummaryData,
} from "@/lib/ai/client";
import type { CourseItem, DocumentCategory } from "@/lib/schemas/academic";
import { cn } from "@/lib/utils";

interface DocumentStatusBannerProps {
  title: string;
  status: DocumentStatus;
  pageCount?: number | null;
  errorCode?: string | null;
  summary?: SummaryData | null;
  summarizing: boolean;
  reuploading?: boolean;
  extractingTasks?: boolean;
  summaryOpen?: boolean;
  compactMode?: boolean;
  category?: DocumentCategory;
  matkulId?: string | null;
  archived?: boolean;
  versi?: number;
  courses?: CourseItem[];
  onRetryProcess: () => void;
  onReuploadPdf?: (file: File) => void;
  onUpdateVersion?: (file: File) => void;
  onReindexDocument?: () => void;
  onSummarize: (regenerate: boolean) => void;
  onExtractTasks?: () => void;
  onUpdateMeta?: (patch: { category?: DocumentCategory; matkulId?: string | null }) => void;
  onToggleArchive?: (archive: boolean) => void;
  onToggleSummary?: () => void;
}

export function DocumentStatusBanner({
  title, status, pageCount, errorCode, summary, summarizing,
  reuploading = false, extractingTasks = false, summaryOpen: controlledSummaryOpen,
  compactMode = false, category = "materi", matkulId = null, archived = false,
  versi = 1, courses = [], onRetryProcess, onReuploadPdf, onUpdateVersion,
  onReindexDocument, onSummarize, onExtractTasks, onUpdateMeta, onToggleArchive, onToggleSummary,
}: DocumentStatusBannerProps) {
  const [localSummaryOpen, setLocalSummaryOpen] = useState(true);
  const reuploadInputRef = useRef<HTMLInputElement>(null);
  const summaryOpen = controlledSummaryOpen ?? localSummaryOpen;
  const handleToggleSummary = onToggleSummary ?? (() => setLocalSummaryOpen((prev) => !prev));

  const permanentFailure = status === "FAILED" && isPermanentPdfErrorCode(errorCode);
  const needsReindex = status === "READY" && errorCode === "EMBED_PROVIDER_MISMATCH";

  return (
    <div className="ui-enter z-10 mt-3 flex w-full max-w-3xl flex-col gap-2">
      <div className="flex flex-col rounded-2xl border border-[#e5e7eb] bg-white shadow-xs transition-[border-color,box-shadow] duration-200 dark:border-border dark:bg-card">
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            {status === "READY" && !needsReindex && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />}
            {status === "PROCESSING" && <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#2563eb]" />}
            {(status === "PENDING" || status === "FAILED" || needsReindex) && (
              <AlertTriangle className={cn("h-4 w-4 shrink-0", status === "FAILED" ? "text-red-600" : "text-amber-600")} />
            )}
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[#111827] dark:text-foreground">{title}</p>
              <p className="text-[11px] text-[#6b7280] dark:text-muted-foreground">
                {status === "READY" && archived && "Diarsipkan (kuota aktif bebas · ringkasan tersimpan tetap dapat dibaca)"}
                {status === "READY" && !archived && !needsReindex && `Siap untuk tanya jawab${pageCount ? ` (${pageCount} halaman terindeks)` : ""}`}
                {needsReindex && mapDocumentErrorCode("EMBED_PROVIDER_MISMATCH")}
                {status === "PROCESSING" && "Sedang mengekstrak teks dan membuat embedding RAG…"}
                {status === "PENDING" && "Menunggu pemrosesan dokumen."}
                {status === "FAILED" && mapDocumentErrorCode(errorCode)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {status === "PENDING" && (
              <button type="button" onClick={onRetryProcess} className="cursor-pointer rounded-full bg-[#2563eb] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#1d4ed8]">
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
                  className="flex cursor-pointer items-center gap-1 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-60 dark:border-red-800/60 dark:bg-red-950/50 dark:text-red-300"
                >
                  {reuploading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Upload className="h-3 w-3" />}
                  <span>{reuploading ? "Mengunggah…" : "Unggah ulang PDF valid"}</span>
                </button>
              </>
            )}
            {status === "FAILED" && !permanentFailure && (
              <button type="button" onClick={onRetryProcess} className="flex cursor-pointer items-center gap-1 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100 dark:border-red-800/60 dark:bg-red-950/50 dark:text-red-300">
                <RefreshCw className="h-3 w-3" />
                <span>Coba lagi</span>
              </button>
            )}
            {needsReindex && onReindexDocument && (
              <button type="button" onClick={onReindexDocument} className="flex cursor-pointer items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 transition hover:bg-amber-100 dark:border-amber-800/60 dark:bg-amber-950/50 dark:text-amber-300">
                <RefreshCw className="h-3 w-3" />
                <span>Indeks ulang</span>
              </button>
            )}
            {status === "READY" && (
              <>
                {!archived && (
                  <button type="button" disabled={summarizing} onClick={() => onSummarize(Boolean(summary))} className="flex cursor-pointer items-center gap-1.5 rounded-full border border-[#dbeafe] bg-[#eff6ff] px-3 py-1.5 text-xs font-semibold text-[#2563eb] transition hover:bg-[#dbeafe] disabled:opacity-60 dark:border-border dark:bg-accent dark:text-foreground">
                    {summarizing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <BookOpenText className="h-3.5 w-3.5" />}
                    <span>{summary ? "Buat Ulang Ringkasan" : "Ringkas Materi"}</span>
                  </button>
                )}
                {summary && (
                  <button type="button" onClick={handleToggleSummary} aria-label="Toggle ringkasan" className="flex cursor-pointer items-center gap-1 rounded-full border border-[#e5e7eb] px-2.5 py-1.5 text-xs font-medium text-[#4b5563] transition hover:bg-[#f3f4f6] dark:border-border dark:text-muted-foreground dark:hover:bg-accent">
                    {summaryOpen ? <><ChevronUp className="h-3.5 w-3.5" /><span>Tutup</span></> : <><ChevronDown className="h-3.5 w-3.5" /><span>Lihat Ringkasan</span></>}
                  </button>
                )}
              </>
            )}
          </div>
        </div>
        {(onUpdateMeta || onToggleArchive) && (
          <DocumentMetaControls
            category={category} matkulId={matkulId} archived={archived}
            isReady={status === "READY"} extractingTasks={extractingTasks}
            versi={versi} reuploading={reuploading} courses={courses}
            onUpdateMeta={(patch) => onUpdateMeta?.(patch)}
            onToggleArchive={(nextArchive) => onToggleArchive?.(nextArchive)}
            onExtractTasks={onExtractTasks} onUpdateVersion={onUpdateVersion}
          />
        )}
      </div>

      {status === "READY" && summary && summaryOpen && (
        <div className={cn("ui-pop rounded-2xl border border-[#dbeafe] bg-white p-4 text-xs shadow-xs dark:border-border dark:bg-card", compactMode && "max-h-48 overflow-y-auto overscroll-contain")}>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="font-semibold text-[#1e40af] dark:text-primary">Ringkasan Materi</span>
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
