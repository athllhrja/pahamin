"use client";

import { useRef } from "react";
import { Plus } from "lucide-react";
import { ComposerActions } from "@/components/ruang-paham/composer-actions";
import { PdfAttachmentCard } from "@/components/ruang-paham/pdf-attachment-card";
import { useAutoResizeTextarea } from "@/lib/hooks/use-auto-resize-textarea";
import { useVoiceInput } from "@/lib/hooks/use-voice-input";
import { useRuangPahamStore } from "@/lib/stores/ruang-paham-store";
import { useTaskDraftStore } from "@/lib/stores/task-draft-store";
import { cn } from "@/lib/utils";

interface ChatComposerProps {
  userId: string;
}

export function ChatComposer({ userId }: ChatComposerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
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

  useAutoResizeTextarea(textareaRef, inputText, isTaskMode);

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
          "flex w-full flex-col rounded-[24px] border border-[#e5e7eb]/90 bg-white px-2 py-1.5 shadow-[0_8px_30px_rgba(37,99,235,0.08)] transition-[border-color,box-shadow,padding,gap] duration-300 ease-out focus-within:border-[#2563eb]/60 focus-within:shadow-[0_10px_34px_rgba(37,99,235,0.14)] md:rounded-[22px] md:px-5 dark:border-border dark:bg-card dark:focus-within:border-ring",
          isTaskMode
            ? "gap-3 px-4 py-3 md:py-4"
            : isMultilineLayout
              ? "gap-2 md:gap-3 md:py-4"
              : "gap-2 md:py-3"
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

        <label htmlFor="ruang-paham-input" className="sr-only">
          {inputLabel}
        </label>

        <div
          className={cn(
            "grid gap-1 md:gap-3",
            isTaskMode
              ? "grid-cols-1 gap-3"
              : isMultilineLayout
                ? "grid-cols-[auto_minmax(0,1fr)_auto] items-end md:items-center md:gap-y-3"
                : "grid-cols-[auto_minmax(0,1fr)_auto] items-end md:grid-cols-[minmax(0,1fr)_auto] md:items-center"
          )}
        >
          {!isTaskMode && (
            <button
              type="button"
              disabled={loading}
              onClick={() => fileInputRef.current?.click()}
              aria-label="Lampirkan PDF"
              className={cn(
                "h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#4b5563] transition hover:bg-[#f3f4f6] hover:text-[#2563eb] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none disabled:opacity-40 md:h-10 md:w-10 md:text-[#6b7280] dark:text-muted-foreground dark:hover:bg-accent dark:hover:text-primary",
                isMultilineLayout
                  ? "flex md:col-start-1 md:row-start-2"
                  : "flex md:hidden"
              )}
            >
              <Plus className="h-5 w-5" aria-hidden="true" />
            </button>
          )}

          <textarea
            ref={textareaRef}
            id="ruang-paham-input"
            rows={isTaskMode ? 2 : 1}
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
            className={cn(
              "field-sizing-content max-h-36 w-full min-w-0 resize-none overflow-y-auto bg-transparent text-sm text-[#111827] placeholder-[#6b7280] outline-none disabled:opacity-60 md:text-[15px] dark:text-foreground dark:placeholder:text-muted-foreground",
              isTaskMode
                ? "min-h-12 leading-relaxed"
                : isMultilineLayout
                  ? "min-h-11 py-2.5 leading-6 md:col-span-3 md:col-start-1 md:row-start-1 md:min-h-12 md:py-0 md:leading-relaxed"
                  : "min-h-11 py-2.5 leading-6 md:min-h-0 md:py-0 md:leading-relaxed"
            )}
          />

          <div
            className={cn(
              "flex shrink-0 items-center justify-end",
              isTaskMode
                ? "justify-self-end"
                : isMultilineLayout && "md:col-start-3 md:row-start-2 md:justify-self-end"
            )}
          >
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
