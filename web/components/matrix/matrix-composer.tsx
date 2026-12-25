"use client";

import { Loader2, Mic, PencilLine, Sparkles } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useVoiceInput } from "@/lib/hooks/use-voice-input";

interface MatrixComposerProps {
  inputText: string;
  isParsing: boolean;
  isRecording: boolean;
  onChangeText: (value: string) => void;
  onSetRecording: (recording: boolean) => void;
  onOpenManual: () => void;
  onSubmit: () => void;
  onCancel: () => void;
}

export function MatrixComposer({
  inputText,
  isParsing,
  isRecording,
  onChangeText,
  onSetRecording,
  onOpenManual,
  onSubmit,
  onCancel,
}: MatrixComposerProps) {
  const { toggleVoice } = useVoiceInput(
    isRecording,
    onSetRecording,
    (transcript) => {
      onChangeText(inputText ? `${inputText} ${transcript}` : transcript);
    }
  );

  return (
    <TooltipProvider>
      <div className="z-20 shrink-0 px-4 pt-2 pb-4 sm:px-6">
        <div className="mx-auto flex w-full max-w-2xl flex-col gap-2 rounded-2xl border border-[#e5e7eb]/90 bg-white px-4 py-3 shadow-[0_10px_30px_rgba(37,99,235,0.10)] transition focus-within:border-[#2563eb]/60 sm:flex-row sm:items-end">
          <label htmlFor="matrix-task-input" className="sr-only">
            Ceritakan tugasmu
          </label>
          <textarea
            id="matrix-task-input"
            rows={1}
            value={inputText}
            disabled={isParsing}
            onChange={(event) => onChangeText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                if (!isParsing && inputText.trim()) {
                  onSubmit();
                }
              }
            }}
            placeholder="Ceritakan tugasmu, mis. Besok kuliah jam 8, lalu kerjakan laporan"
            className="field-sizing-content max-h-28 min-w-0 flex-1 resize-none overflow-y-auto bg-transparent py-1 text-sm leading-relaxed text-[#111827] placeholder-[#9ca3af] outline-none disabled:opacity-60 sm:text-[15px]"
          />

          <div className="flex shrink-0 items-center justify-end gap-1.5">
            <Tooltip>
              <TooltipTrigger
                disabled={isParsing}
                onClick={onOpenManual}
                aria-label="Tambah tugas manual"
                className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#6b7280] transition hover:bg-[#f3f4f6] hover:text-[#2563eb] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
              >
                <PencilLine className="h-4 w-4" />
              </TooltipTrigger>
              <TooltipContent>Tambah manual</TooltipContent>
            </Tooltip>

            {isRecording ? (
              <button
                type="button"
                onClick={toggleVoice}
                className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[#2563eb] px-3.5 text-xs font-semibold text-white transition hover:bg-[#1d4ed8]"
              >
                <span className="flex items-center gap-0.5" aria-hidden="true">
                  <span className="h-2 w-0.5 animate-pulse rounded-full bg-white" />
                  <span className="h-3.5 w-0.5 animate-pulse rounded-full bg-white" />
                  <span className="h-2 w-0.5 animate-pulse rounded-full bg-white" />
                </span>
                <span>Stop</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={isParsing}
                onClick={toggleVoice}
                aria-label="Input suara"
                className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#6b7280] transition hover:bg-[#f3f4f6] hover:text-[#2563eb] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Mic className="h-4 w-4" />
              </button>
            )}

            {isParsing ? (
              <button
                type="button"
                onClick={onCancel}
                className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[#2563eb] px-4 text-xs font-semibold text-white transition hover:bg-[#1d4ed8]"
              >
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Cancel</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onSubmit}
                className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[#2563eb] px-4 text-xs font-semibold text-white transition hover:bg-[#1d4ed8]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Susun</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}
