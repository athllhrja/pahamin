"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { SlidersHorizontal, Sparkles } from "lucide-react";
import type { DocumentItem, ExplanationMode } from "@/lib/stores/ruang-paham-store";

const STYLE_LABEL_MAP: Record<ExplanationMode, string> = {
  santai: "Santai",
  analogi: "Analogi",
  "step-by-step": "Step-by-step",
};

const QUICK_PROMPTS = [
  "Ringkas poin utama dari dokumen ini",
  "Jelaskan istilah penting yang ada di materi",
  "Buat 3 soal latihan dari dokumen ini",
];

const DocumentStatusBanner = dynamic(() =>
  import("@/components/ruang-paham/document-status-banner").then(
    (mod) => mod.DocumentStatusBanner
  )
);

interface ActiveDocumentBarProps {
  document: DocumentItem | null;
  activeStyle: ExplanationMode;
  showQuickPrompts: boolean;
  disabled: boolean;
  summarizing: boolean;
  summaryOpen?: boolean;
  compactMode?: boolean;
  onRetryProcess: () => void;
  onSummarize: (regenerate: boolean) => void;
  onToggleSummary?: () => void;
  onSelectPrompt: (prompt: string) => void;
}

export function ActiveDocumentBar({
  document,
  activeStyle,
  showQuickPrompts,
  disabled,
  summarizing,
  summaryOpen,
  compactMode = false,
  onRetryProcess,
  onSummarize,
  onToggleSummary,
  onSelectPrompt,
}: ActiveDocumentBarProps) {
  const statusUpper = document?.status.toUpperCase();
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
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Link
          href="/pengaturan/chat"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#dbeafe] bg-[#eff6ff]/90 px-3 py-1 text-[11px] font-medium text-[#1e40af] transition hover:bg-[#dbeafe] dark:border-border dark:bg-card dark:text-foreground"
        >
          <SlidersHorizontal className="h-3 w-3 text-[#2563eb]" />
          <span>Gaya: {STYLE_LABEL_MAP[activeStyle]}</span>
        </Link>
      </div>

      {document && (
        <DocumentStatusBanner
          title={document.title}
          status={normalizedStatus}
          pageCount={document.pageCount}
          errorCode={document.errorCode}
          summary={document.summary}
          summarizing={summarizing}
          summaryOpen={summaryOpen}
          compactMode={compactMode}
          onRetryProcess={onRetryProcess}
          onSummarize={onSummarize}
          onToggleSummary={onToggleSummary}
        />
      )}

      {document && showQuickPrompts && normalizedStatus === "READY" && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={disabled}
              onClick={() => onSelectPrompt(prompt)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#dbeafe] bg-white px-3.5 py-1.5 text-xs font-medium text-[#1e40af] shadow-xs transition hover:border-[#93c5fd] hover:bg-[#eff6ff] disabled:cursor-not-allowed disabled:opacity-50 dark:border-border dark:bg-card dark:text-foreground dark:hover:bg-accent"
            >
              <Sparkles className="h-3 w-3 shrink-0 text-[#2563eb]" />
              <span>{prompt}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
