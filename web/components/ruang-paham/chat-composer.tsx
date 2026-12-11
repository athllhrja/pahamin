"use client";

import { useRef } from "react";
import { Mic, Plus, Send } from "lucide-react";
import { PdfAttachmentCard } from "@/components/ruang-paham/pdf-attachment-card";
import { useVoiceInput } from "@/lib/hooks/use-voice-input";
import { cn } from "@/lib/utils";

interface ChatComposerProps {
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
  const hasContent = Boolean(inputText.trim() || selectedFile);
  const isMultilineLayout = Boolean(
    selectedFile || inputText.includes("\n") || inputText.length > 48
  );

  const { toggleVoice } = useVoiceInput(
    isRecording,
    onSetRecording,
    (transcript) => {
      onChangeText(inputText ? `${inputText} ${transcript}` : transcript);
    }
  );

  const renderActionButtons = () => {
    if (loading) {
      return (
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full bg-[#2563eb] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1d4ed8]"
        >
          <span className="flex items-center gap-1" aria-hidden="true">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white/80" />
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white/60" />
          </span>
          <span>Cancel</span>
        </button>
      );
    }

    if (isRecording) {
      return (
        <button
          type="button"
          onClick={toggleVoice}
          className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full bg-[#2563eb] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1d4ed8]"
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

    return (
      <div className="flex items-center gap-2">
        {!isMultilineLayout && (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-[#2563eb] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1d4ed8]"
          >
            <span>Add</span>
            <Plus className="h-3.5 w-3.5" />
          </button>
        )}
        <button
          type="button"
          onClick={toggleVoice}
          aria-label="Dikte suara"
          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#6b7280] transition hover:bg-[#f3f4f6] hover:text-[#2563eb]"
        >
          <Mic className="h-4 w-4" />
        </button>
        {hasContent && (
          <button
            type="button"
            onClick={onSubmit}
            aria-label="Kirim pesan"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#2563eb] text-white transition hover:bg-[#1d4ed8]"
          >
            <Send className="h-4 w-4" />
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="z-10 w-full max-w-2xl">
      <div
        className={cn(
          "flex w-full flex-col rounded-[22px] border border-[#e5e7eb]/90 bg-white px-5 py-3 shadow-[0_8px_30px_rgba(37,99,235,0.08)] transition focus-within:border-[#2563eb]/60 focus-within:shadow-[0_10px_34px_rgba(37,99,235,0.12)]",
          isMultilineLayout ? "gap-3 py-4" : "gap-2"
        )}
      >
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

        {selectedFile && (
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
            placeholder="Materi apa hari ini..."
            className="max-h-36 w-full resize-none bg-transparent text-sm leading-relaxed text-[#111827] placeholder-[#9ca3af] outline-none disabled:opacity-60 sm:text-[15px]"
          />

          <div
            className={cn(
              "flex items-center",
              isMultilineLayout ? "justify-between" : "shrink-0 justify-end"
            )}
          >
            {isMultilineLayout && (
              <button
                type="button"
                disabled={loading}
                onClick={() => fileInputRef.current?.click()}
                aria-label="Lampirkan PDF"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#6b7280] transition hover:bg-[#f3f4f6] hover:text-[#2563eb] disabled:opacity-40"
              >
                <Plus className="h-5 w-5" />
              </button>
            )}
            {renderActionButtons()}
          </div>
        </div>
      </div>
    </div>
  );
}
