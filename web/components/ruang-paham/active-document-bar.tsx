"use client";

import dynamic from "next/dynamic";
import { Sparkles } from "lucide-react";
import type { CourseItem, DocumentCategory } from "@/lib/schemas/academic";
import type { DocumentItem } from "@/lib/stores/ruang-paham-store";

const QUICK_PROMPTS = [
  "Ringkas poin utama dari dokumen ini",
  "Jelaskan istilah penting yang ada di materi",
  "Apa kesimpulan utama dari materi ini?",
];

const DocumentStatusBanner = dynamic(() =>
  import("@/components/ruang-paham/document-status-banner").then(
    (mod) => mod.DocumentStatusBanner
  )
);

interface ActiveDocumentBarProps {
  document: DocumentItem | null;
  showQuickPrompts: boolean;
  disabled: boolean;
  summarizing: boolean;
  reuploading?: boolean;
  extractingTasks?: boolean;
  summaryOpen?: boolean;
  cardOpen?: boolean;
  compactMode?: boolean;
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
  onSelectPrompt: (prompt: string) => void;
}

export function ActiveDocumentBar({
  document,
  showQuickPrompts,
  disabled,
  summarizing,
  reuploading = false,
  extractingTasks = false,
  summaryOpen,
  cardOpen,
  compactMode = false,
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
  onSelectPrompt,
}: ActiveDocumentBarProps) {
  if (!document) {
    return null;
  }

  const statusUpper = document.status.toUpperCase();
  const normalizedStatus =
    statusUpper === "READY" ||
    statusUpper === "COMPLETED" ||
    statusUpper === "PROCESSING" ||
    statusUpper === "FAILED"
      ? statusUpper === "COMPLETED"
        ? "READY"
        : statusUpper
      : "PENDING";

  return (
    <div className="z-10 flex w-full max-w-3xl flex-col items-center gap-2.5">
      <DocumentStatusBanner
        title={document.title}
        status={normalizedStatus}
        pageCount={document.pageCount}
        errorCode={document.errorCode}
        summary={document.summary}
        summarizing={summarizing}
        reuploading={reuploading}
        extractingTasks={extractingTasks}
        summaryOpen={summaryOpen}
        cardOpen={cardOpen}
        compactMode={compactMode}
        category={document.category}
        matkulId={document.matkulId}
        archived={Boolean(document.archived)}
        versi={document.versi ?? 1}
        courses={courses}
        onRetryProcess={onRetryProcess}
        onReuploadPdf={onReuploadPdf}
        onUpdateVersion={onUpdateVersion}
        onReindexDocument={onReindexDocument}
        onSummarize={onSummarize}
        onExtractTasks={onExtractTasks}
        onUpdateMeta={onUpdateMeta}
        onToggleArchive={onToggleArchive}
        onToggleSummary={onToggleSummary}
        onToggleCard={onToggleCard}
      />

      {showQuickPrompts && normalizedStatus === "READY" && !document.archived && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={disabled}
              onClick={() => onSelectPrompt(prompt)}
              className="inline-flex min-h-11 max-w-full cursor-pointer items-center gap-1.5 rounded-full border border-[#dbeafe] bg-white px-3.5 py-2 text-left text-xs font-medium text-[#1e40af] shadow-xs transition hover:border-[#93c5fd] hover:bg-[#eff6ff] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 md:min-h-0 md:py-1.5 dark:border-border dark:bg-card dark:text-foreground dark:hover:bg-accent"
            >
              <Sparkles className="h-3 w-3 shrink-0 text-[#2563eb]" aria-hidden="true" />
              <span>{prompt}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
