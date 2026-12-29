"use client";

import { Loader2, Mic, Plus, Send, Sparkles } from "lucide-react";
import type { ComposerMode } from "@/lib/stores/ruang-paham-store";

interface ComposerActionsProps {
  composerMode: ComposerMode;
  loading: boolean;
  isRecording: boolean;
  hasContent: boolean;
  isMultilineLayout: boolean;
  onAttachFile: () => void;
  onToggleVoice: () => void;
  onSubmit: () => void;
  onCancel: () => void;
}

export function ComposerActions({
  composerMode,
  loading,
  isRecording,
  hasContent,
  isMultilineLayout,
  onAttachFile,
  onToggleVoice,
  onSubmit,
  onCancel,
}: ComposerActionsProps) {
  const isTaskMode = composerMode === "task";

  if (loading) {
    return (
      <button
        type="button"
        onClick={onCancel}
        className="inline-flex h-11 min-w-11 shrink-0 cursor-pointer items-center gap-2 rounded-full bg-[#2563eb] px-4 text-xs font-semibold text-white transition hover:bg-[#1d4ed8] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:ring-offset-2 focus-visible:outline-none md:h-10"
      >
        {isTaskMode ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
        ) : (
          <span className="flex items-center gap-1" aria-hidden="true">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white/80" />
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white/60" />
          </span>
        )}
        <span>Cancel</span>
      </button>
    );
  }

  if (isRecording) {
    return (
      <button
        type="button"
        onClick={onToggleVoice}
        className="inline-flex h-11 min-w-11 shrink-0 cursor-pointer items-center gap-2 rounded-full bg-[#2563eb] px-4 text-xs font-semibold text-white transition hover:bg-[#1d4ed8] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:ring-offset-2 focus-visible:outline-none md:h-10"
      >
        <span className="flex items-center gap-0.5" aria-hidden="true">
          <span className="h-2.5 w-1 animate-pulse rounded-full bg-white" />
          <span className="h-4 w-1 animate-pulse rounded-full bg-white" />
          <span className="h-2.5 w-1 animate-pulse rounded-full bg-white" />
        </span>
        <span>Stop</span>
      </button>
    );
  }

  if (isTaskMode) {
    return (
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleVoice}
          aria-label="Dikte suara"
          className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#6b7280] transition hover:bg-[#f3f4f6] hover:text-[#2563eb] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none md:h-10 md:w-10 dark:text-muted-foreground dark:hover:bg-accent dark:hover:text-primary"
        >
          <Mic className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onSubmit}
          className="inline-flex h-11 min-w-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[#2563eb] px-4 text-xs font-semibold text-white transition hover:bg-[#1d4ed8] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:ring-offset-2 focus-visible:outline-none md:h-10"
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Susun</span>
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1 md:gap-2">
      {!isMultilineLayout && (
        <button
          type="button"
          onClick={onAttachFile}
          className="hidden h-10 shrink-0 cursor-pointer items-center gap-1 rounded-full bg-[#2563eb] px-4 text-xs font-semibold text-white transition hover:bg-[#1d4ed8] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:ring-offset-2 focus-visible:outline-none md:inline-flex"
        >
          <span>Add</span>
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
      <button
        type="button"
        onClick={onToggleVoice}
        aria-label="Dikte suara"
        className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#6b7280] transition hover:bg-[#f3f4f6] hover:text-[#2563eb] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none md:h-10 md:w-10 dark:text-muted-foreground dark:hover:bg-accent dark:hover:text-primary"
      >
        <Mic className="h-4 w-4" aria-hidden="true" />
      </button>
      {hasContent && (
        <button
          type="button"
          onClick={onSubmit}
          aria-label="Kirim pesan"
          className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#2563eb] text-white transition hover:bg-[#1d4ed8] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:ring-offset-2 focus-visible:outline-none md:h-10 md:w-10"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
