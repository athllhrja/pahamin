"use client";

import { Loader2, Mic, PencilLine, Sparkles } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useVoiceInput } from "@/lib/hooks/use-voice-input";
import { useMatrixStore } from "@/lib/stores/matrix-store";
import { useTaskDraftStore } from "@/lib/stores/task-draft-store";

interface MatrixComposerProps {
  onOpenManual: () => void;
  onReviewOpen: () => void;
}

export function MatrixComposer({
  onOpenManual,
  onReviewOpen,
}: MatrixComposerProps) {
  const inputText = useMatrixStore((state) => state.inputText);
  const isRecording = useMatrixStore((state) => state.isRecording);
  const setInputText = useMatrixStore((state) => state.setInputText);
  const setIsRecording = useMatrixStore((state) => state.setIsRecording);
  const isParsing = useTaskDraftStore((state) => state.status === "parsing");
  const parseTextToDrafts = useTaskDraftStore(
    (state) => state.parseTextToDrafts
  );
  const cancelParsing = useTaskDraftStore((state) => state.cancelParsing);

  const { toggleVoice } = useVoiceInput(
    isRecording,
    setIsRecording,
    (transcript) => {
      setInputText(inputText ? `${inputText} ${transcript}` : transcript);
    }
  );

  const handleSubmit = async () => {
    const ok = await parseTextToDrafts(inputText);
    if (ok) {
      setInputText("");
      onReviewOpen();
    }
  };

  return (
    <TooltipProvider>
      <div className="z-20 shrink-0 px-4 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6 sm:pb-4">
        <div className="mx-auto flex w-full max-w-2xl flex-col gap-2 rounded-2xl border border-[#e5e7eb]/90 bg-white px-4 py-3 shadow-[0_10px_30px_rgba(37,99,235,0.10)] transition-[border-color,box-shadow] focus-within:border-[#2563eb]/60 sm:flex-row sm:items-end dark:border-border dark:bg-card dark:focus-within:border-ring">
          <label htmlFor="matrix-task-input" className="sr-only">
            Ceritakan tugasmu
          </label>
          <textarea
            id="matrix-task-input"
            rows={1}
            value={inputText}
            disabled={isParsing}
            onChange={(event) => setInputText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                if (!isParsing && inputText.trim()) {
                  void handleSubmit();
                }
              }
            }}
            placeholder="Ceritakan tugasmu, mis. Besok kuliah jam 8, lalu kerjakan laporan"
            className="field-sizing-content max-h-28 min-w-0 flex-1 resize-none overflow-y-auto bg-transparent py-1 text-sm leading-relaxed text-[#111827] placeholder-[#9ca3af] outline-none disabled:opacity-60 sm:text-[15px] dark:text-foreground dark:placeholder:text-muted-foreground"
          />

          <div className="flex shrink-0 items-center justify-end gap-1.5">
            <Tooltip>
              <TooltipTrigger
                disabled={isParsing}
                onClick={onOpenManual}
                aria-label="Tambah tugas manual"
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#6b7280] transition hover:bg-[#f3f4f6] hover:text-[#2563eb] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40 dark:text-muted-foreground dark:hover:bg-accent dark:hover:text-primary"
              >
                <PencilLine className="h-4 w-4" />
              </TooltipTrigger>
              <TooltipContent>Tambah manual</TooltipContent>
            </Tooltip>

            {isRecording ? (
              <button
                type="button"
                onClick={toggleVoice}
                className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[#2563eb] px-4 text-xs font-semibold text-white transition hover:bg-[#1d4ed8] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:ring-offset-2 focus-visible:outline-none"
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
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#6b7280] transition hover:bg-[#f3f4f6] hover:text-[#2563eb] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40 dark:text-muted-foreground dark:hover:bg-accent dark:hover:text-primary"
              >
                <Mic className="h-4 w-4" />
              </button>
            )}

            {isParsing ? (
              <button
                type="button"
                onClick={cancelParsing}
                className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[#2563eb] px-4 text-xs font-semibold text-white transition hover:bg-[#1d4ed8] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:ring-offset-2 focus-visible:outline-none"
              >
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Cancel</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void handleSubmit()}
                className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[#2563eb] px-4 text-xs font-semibold text-white transition hover:bg-[#1d4ed8] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:ring-offset-2 focus-visible:outline-none"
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
