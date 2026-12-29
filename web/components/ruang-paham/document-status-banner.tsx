"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { DocumentMetaControls } from "@/components/ruang-paham/document-meta-controls";
import { DocumentStatusActions } from "@/components/ruang-paham/document-status-actions";
import { DocumentStatusIndicator } from "@/components/ruang-paham/document-status-indicator";
import { DocumentSummaryPanel } from "@/components/ruang-paham/document-summary-panel";
import {
  isPermanentPdfErrorCode,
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
  cardOpen?: boolean;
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
  onToggleCard?: () => void;
}

export function DocumentStatusBanner({
  title,
  status,
  pageCount,
  errorCode,
  summary,
  summarizing,
  reuploading = false,
  extractingTasks = false,
  summaryOpen: controlledSummaryOpen,
  cardOpen: controlledCardOpen,
  compactMode = false,
  category = "materi",
  matkulId = null,
  archived = false,
  versi = 1,
  courses = [],
  onRetryProcess,
  onReuploadPdf,
  onUpdateVersion,
  onReindexDocument,
  onSummarize,
  onExtractTasks,
  onUpdateMeta,
  onToggleArchive,
  onToggleSummary,
  onToggleCard,
}: DocumentStatusBannerProps) {
  const [localSummaryOpen, setLocalSummaryOpen] = useState(true);
  const [localCardOpen, setLocalCardOpen] = useState(true);
  const summaryOpen = controlledSummaryOpen ?? localSummaryOpen;
  const cardOpen = controlledCardOpen ?? localCardOpen;
  const handleToggleSummary =
    onToggleSummary ?? (() => setLocalSummaryOpen((prev) => !prev));
  const handleToggleCard =
    onToggleCard ?? (() => setLocalCardOpen((prev) => !prev));

  const permanentFailure = status === "FAILED" && isPermanentPdfErrorCode(errorCode);
  const needsReindex = status === "READY" && errorCode === "EMBED_PROVIDER_MISMATCH";
  const hasActions =
    status === "PENDING" ||
    (status === "FAILED" && (!permanentFailure || Boolean(onReuploadPdf))) ||
    (needsReindex && Boolean(onReindexDocument)) ||
    (status === "READY" && (!archived || Boolean(summary)));

  return (
    <div className="ui-enter z-10 mt-1 flex w-full max-w-3xl flex-col gap-2 md:mt-3">
      <div className="flex flex-col rounded-2xl border border-[#e5e7eb] bg-white shadow-xs transition-[border-color,box-shadow] duration-200 dark:border-border dark:bg-card">
        <div
          className={cn(
            "flex flex-col gap-2.5 px-3.5 md:flex-row md:flex-wrap md:items-center md:justify-between md:gap-2 md:px-4 md:py-2.5",
            cardOpen ? "py-2.5" : "py-1"
          )}
        >
          <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
            <DocumentStatusIndicator
              title={title}
              status={status}
              archived={archived}
              needsReindex={needsReindex}
              pageCount={pageCount}
              errorCode={errorCode}
              cardOpen={cardOpen}
            />

            <button
              type="button"
              onClick={handleToggleCard}
              aria-expanded={cardOpen}
              aria-label={cardOpen ? "Tutup detail dokumen" : "Lihat detail dokumen"}
              className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#4b5563] transition hover:bg-[#f3f4f6] hover:text-[#111827] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none md:hidden dark:text-muted-foreground dark:hover:bg-accent dark:hover:text-foreground"
            >
              {cardOpen ? (
                <ChevronUp className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>

          {hasActions && (
            <div className={cn("flex flex-wrap items-center gap-2", !cardOpen && "hidden md:flex")}>
              <DocumentStatusActions
                status={status}
                archived={archived}
                permanentFailure={permanentFailure}
                needsReindex={needsReindex}
                reuploading={reuploading}
                summarizing={summarizing}
                summary={summary}
                summaryOpen={summaryOpen}
                onRetryProcess={onRetryProcess}
                onReuploadPdf={onReuploadPdf}
                onReindexDocument={onReindexDocument}
                onSummarize={onSummarize}
                onToggleSummary={handleToggleSummary}
              />
            </div>
          )}
        </div>

        {(onUpdateMeta || onToggleArchive) && (
          <DocumentMetaControls
            className={!cardOpen ? "hidden md:flex" : undefined}
            category={category}
            matkulId={matkulId}
            archived={archived}
            isReady={status === "READY"}
            extractingTasks={extractingTasks}
            versi={versi}
            reuploading={reuploading}
            courses={courses}
            onUpdateMeta={(patch) => onUpdateMeta?.(patch)}
            onToggleArchive={(nextArchive) => onToggleArchive?.(nextArchive)}
            onExtractTasks={onExtractTasks}
            onUpdateVersion={onUpdateVersion}
          />
        )}
      </div>

      {status === "READY" && summary && summaryOpen && (
        <DocumentSummaryPanel
          summary={summary}
          compactMode={compactMode}
          cardOpen={cardOpen}
        />
      )}
    </div>
  );
}
