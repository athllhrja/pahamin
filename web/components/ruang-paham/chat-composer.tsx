"use client";

import { useRef } from "react";
import { Plus } from "lucide-react";
import { ComposerActions } from "@/components/ruang-paham/composer-actions";
import { PdfAttachmentCard } from "@/components/ruang-paham/pdf-attachment-card";
import { useVoiceInput } from "@/lib/hooks/use-voice-input";
import { useRuangPahamStore } from "@/lib/stores/ruang-paham-store";
import { useTaskDraftStore } from "@/lib/stores/task-draft-store";
import { cn } from "@/lib/utils";

interface ChatComposerProps {
  userId: string;
}

export function ChatComposer({ userId }: ChatComposerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const composerMode = useRuangPahamStore((state) => state.composerMode);
  const inputText = useRuangPahamStore((state) => state.inputText);
  const selectedFile = useRuangPahamStore((state) => state.selectedFile);
  const chatLoading = useRuangPahamStore((state) => state.loading);
  const uploadingFile = useRuangPahamStore((state) => state.uploadingFile);
  const isRecording = useRuangPahamStore((state) => state.isRecording);
  const setInputText = useRuangPahamStore((state) => state.setInputText);
  const selectFile = useRuangPahamStore((state) => state.selectFile);
  const setIsRecording = useRuangPahamStore((state) => state.setIsRecording);

  const isParsing = useTaskDraftStore((state) => state.status === "parsing");
  const parseTextToDrafts = useTaskDraftStore(
    (state) => state.parseTextToDrafts
  );
  const cancelParsing = useTaskDraftStore((state) => state.cancelParsing);

  const isTaskMode = composerMode === "task";
  const loading = isTaskMode ? isParsing : chatLoading;
  const hasContent = isTaskMode
    ? Boolean(inputText.trim())
    : Boolean(inputText.trim() || selectedFile);
  const isMultilineLayout =
    isTaskMode ||
    Boolean(selectedFile || inputText.includes("\n") || inputText.length > 48);

  const { toggleVoice } = useVoiceInput(
    isRecording,
    setIsRecording,
    (transcript) => {
      setInputText(inputText ? `${inputText} ${transcript}` : transcript);
    }
  );

  const handleSubmit = () => {
    if (isTaskMode) {
      void parseTextToDrafts(inputText);
      return;
    }
    void useRuangPahamStore.getState().sendMessage(userId);
  };

  const handleCancel = () => {
    if (isTaskMode) {
      cancelParsing();
      return;
    }
    useRuangPahamStore.getState().cancelRequest();
  };

  const inputLabel = isTaskMode
    ? "Ceritakan kegiatan dan tugasmu"
    : "Tulis pertanyaan atau materi untuk Ruang Paham";
  const placeholder = isTaskMode
    ? "Ceritakan kegiatan dan tugasmu, mis. Besok kuliah jam 8, lalu kerjakan frontend dan debugging"
    : "Materi apa hari ini…";

  return (
    <div className="z-10 w-full max-w-2xl">
      <div
        className={cn(
          "flex w-full flex-col rounded-[22px] border border-[#e5e7eb]/90 bg-white px-5 py-3 shadow-[0_8px_30px_rgba(37,99,235,0.08)] transition-[border-color,box-shadow,padding,gap] duration-300 ease-out focus-within:border-[#2563eb]/60 focus-within:shadow-[0_10px_34px_rgba(37,99,235,0.14)] dark:border-border dark:bg-card dark:focus-within:border-ring",
          isMultilineLayout ? "gap-3 py-4" : "gap-2"
        )}
      >
        {!isTaskMode && (
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf"
            aria-label="Pilih berkas PDF"
            onChange={(event) => {
              selectFile(event.target.files?.[0] ?? null);
              event.target.value = "";
            }}
            className="hidden"
          />
        )}

        {!isTaskMode && selectedFile && (
          <PdfAttachmentCard
            fileName={selectedFile.name}
            uploading={uploadingFile}
            onRemove={() => selectFile(null)}
          />
        )}

        <div
          className={cn(
            "flex gap-3",
            isMultilineLayout ? "flex-col" : "items-center"
          )}
        >
          <label htmlFor="ruang-paham-input" className="sr-only">
            {inputLabel}
          </label>
          <textarea
            id="ruang-paham-input"
            rows={isMultilineLayout ? 2 : 1}
            value={inputText}
            disabled={loading}
            onChange={(event) => setInputText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                if (!loading && hasContent) {
                  handleSubmit();
                }
              }
            }}
            placeholder={placeholder}
            className="max-h-36 w-full resize-none bg-transparent text-sm leading-relaxed text-[#111827] placeholder-[#9ca3af] outline-none disabled:opacity-60 sm:text-[15px] dark:text-foreground dark:placeholder:text-muted-foreground"
          />

          <div
            className={cn(
              "flex items-center",
              isMultilineLayout ? "justify-between" : "shrink-0 justify-end"
            )}
          >
            {isMultilineLayout && !isTaskMode ? (
              <button
                type="button"
                disabled={loading}
                onClick={() => fileInputRef.current?.click()}
                aria-label="Lampirkan PDF"
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-[#6b7280] transition hover:bg-[#f3f4f6] hover:text-[#2563eb] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none disabled:opacity-40 dark:text-muted-foreground dark:hover:bg-accent dark:hover:text-primary"
              >
                <Plus className="h-5 w-5" />
              </button>
            ) : (
              <span />
            )}
            <ComposerActions
              composerMode={composerMode}
              loading={loading}
              isRecording={isRecording}
              hasContent={hasContent}
              isMultilineLayout={isMultilineLayout}
              onAttachFile={() => fileInputRef.current?.click()}
              onToggleVoice={toggleVoice}
              onSubmit={handleSubmit}
              onCancel={handleCancel}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
