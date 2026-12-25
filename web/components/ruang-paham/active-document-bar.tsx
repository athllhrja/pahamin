"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { Check, ChevronDown, SlidersHorizontal, Sparkles } from "lucide-react";
import {
  EXPLANATION_STYLE_LABEL_MAP,
  EXPLANATION_STYLE_OPTIONS,
} from "@/components/pengaturan/explanation-style-list";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { DocumentItem, ExplanationMode } from "@/lib/stores/ruang-paham-store";
import { cn } from "@/lib/utils";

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
  onSelectStyle?: (style: ExplanationMode) => void;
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
  onSelectStyle,
  onRetryProcess,
  onSummarize,
  onToggleSummary,
  onSelectPrompt,
}: ActiveDocumentBarProps) {
  const [styleOpen, setStyleOpen] = useState(false);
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
        <Popover open={styleOpen} onOpenChange={setStyleOpen}>
          <PopoverTrigger
            aria-label="Pilih gaya penjelasan"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#dbeafe] bg-[#eff6ff]/90 px-3 py-1 text-[11px] font-medium text-[#1e40af] transition hover:bg-[#dbeafe] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none dark:border-border dark:bg-card dark:text-foreground dark:hover:bg-accent"
          >
            <SlidersHorizontal className="h-3 w-3 text-[#2563eb]" />
            <span>Gaya: {EXPLANATION_STYLE_LABEL_MAP[activeStyle]}</span>
            <ChevronDown className="h-3 w-3 opacity-75" />
          </PopoverTrigger>
          <PopoverContent align="center" className="w-72 p-1.5">
            <div role="listbox" aria-label="Gaya Penjelasan" className="flex flex-col gap-0.5">
              {EXPLANATION_STYLE_OPTIONS.map((option) => {
                const IconComponent = option.icon;
                const isSelected = option.key === activeStyle;
                return (
                  <button
                    key={option.key}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onSelectStyle?.(option.key);
                      setStyleOpen(false);
                    }}
                    className={cn(
                      "flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none",
                      isSelected
                        ? "bg-[#eff6ff] text-[#1e40af] dark:bg-accent dark:text-foreground"
                        : "hover:bg-[#f3f4f6] dark:hover:bg-muted"
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg",
                        isSelected
                          ? "bg-[#2563eb] text-white"
                          : "bg-[#f3f4f6] text-[#6b7280] dark:bg-muted dark:text-muted-foreground"
                      )}
                    >
                      <IconComponent className="h-3.5 w-3.5" />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="text-xs font-semibold text-[#111827] dark:text-foreground">
                        {option.label}
                      </span>
                      <span className="text-[11px] text-[#6b7280] dark:text-muted-foreground">
                        {option.description}
                      </span>
                    </span>
                    {isSelected && (
                      <Check className="h-3.5 w-3.5 shrink-0 text-[#2563eb]" />
                    )}
                  </button>
                );
              })}
            </div>
            <div className="mt-1 border-t border-[#e5e7eb] pt-1 dark:border-border">
              <Link
                href="/settings?section=chatStyle"
                onClick={() => setStyleOpen(false)}
                className="block rounded-lg px-2.5 py-1.5 text-center text-[11px] font-medium text-[#2563eb] transition hover:bg-[#eff6ff] dark:hover:bg-accent"
              >
                Buka di Setelan
              </Link>
            </div>
          </PopoverContent>
        </Popover>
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
