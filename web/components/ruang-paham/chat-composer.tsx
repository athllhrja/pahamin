"use client";

import { useRef } from "react";
import { Plus } from "lucide-react";
import { ComposerActions } from "@/components/ruang-paham/composer-actions";
import { PdfAttachmentCard } from "@/components/ruang-paham/pdf-attachment-card";
import { useVoiceInput } from "@/lib/hooks/use-voice-input";
import type { ComposerMode } from "@/lib/stores/ruang-paham-store";
import { cn } from "@/lib/utils";

interface ChatComposerProps {
  composerMode: ComposerMode;
  inputText: string;
  selectedFile: File | null;
  loading: boolean;
  uploadingFile: boolean;
  isRecording: boolean;
  onChangeText: (value: string) => void;
  onSelectFile: (file: File | null) => void;
  onSetRecording: (recording: boolean) => void;
  onSubmit: () => void;
  onCancel: () => void;
}

export function ChatComposer({
  composerMode,
  inputText,
  selectedFile,
  loading,
  uploadingFile,
  isRecording,
  onChangeText,
  onSelectFile,
  onSetRecording,
  onSubmit,
  onCancel,
}: ChatComposerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isTaskMode = composerMode === "task";
  const hasContent = isTaskMode
    ? Boolean(inputText.trim())
    : Boolean(inputText.trim() || selectedFile);
  const isMultilineLayout =
    isTaskMode ||
    Boolean(selectedFile || inputText.includes("\n") || inputText.length > 48);

  const { toggleVoice } = useVoiceInput(
    isRecording,
    onSetRecording,
    (transcript) => {
      onChangeText(inputText ? `${inputText} ${transcript}` : transcript);
    }
  );

  const placeholder = isTaskMode
    ? "Ceritakan kegiatan dan tugasmu, mis. Besok kuliah jam 8, lalu kerjakan frontend dan debugging"
    : "Materi apa hari ini...";

  return (
    <div className="z-10 w-full max-w-2xl">
      <div
        className={cn(
          "flex w-full flex-col rounded-[22px] border border-[#e5e7eb]/90 bg-white px-5 py-3 shadow-[0_8px_30px_rgba(37,99,235,0.08)] transition-all duration-300 ease-out focus-within:border-[#2563eb]/60 focus-within:shadow-[0_10px_34px_rgba(37,99,235,0.14)] dark:border-border dark:bg-card",
          isMultilineLayout ? "gap-3 py-4" : "gap-2"
        )}
      >
        {!isTaskMode && (
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf"
            onChange={(event) => {
              onSelectFile(event.target.files?.[0] ?? null);
              event.target.value = "";
            }}
            className="hidden"
          />
        )}

        {!isTaskMode && selectedFile && (
          <PdfAttachmentCard
            fileName={selectedFile.name}
            uploading={uploadingFile}
            onRemove={() => onSelectFile(null)}
          />
        )}

        <div
          className={cn(
            "flex gap-3",
            isMultilineLayout ? "flex-col" : "items-center"
          )}
        >
          <textarea
            rows={isMultilineLayout ? 2 : 1}
            value={inputText}
            disabled={loading}
            onChange={(event) => onChangeText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                if (!loading && hasContent) {
                  onSubmit();
                }
              }
            }}
            placeholder={placeholder}
            className="max-h-36 w-full resize-none bg-transparent text-sm leading-relaxed text-[#111827] placeholder-[#9ca3af] outline-none disabled:opacity-60 sm:text-[15px] dark:text-foreground"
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
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#6b7280] transition hover:bg-[#f3f4f6] hover:text-[#2563eb] disabled:opacity-40 dark:hover:bg-accent"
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
              onSubmit={onSubmit}
              onCancel={onCancel}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
