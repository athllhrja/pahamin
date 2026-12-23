"use client";

import { FileText, Sparkles } from "lucide-react";
import type { DocumentItem } from "@/lib/stores/ruang-paham-store";
import { cn } from "@/lib/utils";

const STATUS_META: Record<string, { label: string; className: string }> = {
  READY: { label: "Siap ditanya", className: "bg-emerald-50 text-emerald-700" },
  COMPLETED: { label: "Siap ditanya", className: "bg-emerald-50 text-emerald-700" },
  PROCESSING: { label: "Sedang diproses", className: "bg-amber-50 text-amber-700" },
  PENDING: { label: "Menunggu proses", className: "bg-slate-100 text-slate-600" },
  FAILED: { label: "Gagal diproses", className: "bg-red-50 text-red-600" },
};

const QUICK_PROMPTS = [
  "Ringkas poin utama dari dokumen ini",
  "Jelaskan istilah penting yang ada di materi",
  "Buat 3 soal latihan dari dokumen ini",
];

interface ActiveDocumentBarProps {
  document: DocumentItem | null;
  showQuickPrompts: boolean;
  disabled: boolean;
  onSelectPrompt: (prompt: string) => void;
}

export function ActiveDocumentBar({
  document,
  showQuickPrompts,
  disabled,
  onSelectPrompt,
}: ActiveDocumentBarProps) {
  if (!document) {
    return null;
  }

  const statusMeta =
    STATUS_META[document.status.toUpperCase()] ?? STATUS_META.PENDING;

  return (
    <div className="z-10 flex w-full max-w-3xl flex-col items-center gap-2.5">
      <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-[#e5e7eb] bg-white/95 px-3.5 py-1.5 text-xs shadow-xs">
        <FileText className="h-3.5 w-3.5 shrink-0 text-[#2563eb]" />
        <span className="truncate font-medium text-[#111827]">
          {document.title}
        </span>
        <span
          className={cn(
            "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold",
            statusMeta.className
          )}
        >
          {statusMeta.label}
        </span>
      </div>

      {showQuickPrompts && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={disabled}
              onClick={() => onSelectPrompt(prompt)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#dbeafe] bg-white px-3.5 py-1.5 text-xs font-medium text-[#1e40af] shadow-xs transition hover:border-[#93c5fd] hover:bg-[#eff6ff] disabled:cursor-not-allowed disabled:opacity-50"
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
