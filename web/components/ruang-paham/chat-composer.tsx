"use client";

import { useRef } from "react";
import { FileText, Mic, Plus, Send, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChatComposerProps {
  inputText: string;
  selectedFile: File | null;
  loading: boolean;
  onChangeText: (value: string) => void;
  onSelectFile: (file: File | null) => void;
  onSubmit: () => void;
}

export function ChatComposer({
  inputText,
  selectedFile,
  loading,
  onChangeText,
  onSelectFile,
  onSubmit,
}: ChatComposerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const hasContent = Boolean(inputText.trim() || selectedFile);

  return (
    <div className="z-10 w-full max-w-2xl">
      {selectedFile && (
        <div className="mb-2.5 inline-flex items-center gap-2 rounded-full border border-[#dbeafe] bg-[#eff6ff] px-3.5 py-1.5 text-xs font-medium text-[#1e40af]">
          <FileText className="h-3.5 w-3.5 shrink-0" />
          <span className="max-w-xs truncate">{selectedFile.name}</span>
          <button
            type="button"
            onClick={() => onSelectFile(null)}
            aria-label="Hapus lampiran"
            className="cursor-pointer rounded-full p-0.5 transition hover:bg-[#dbeafe]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div className="flex min-h-15 w-full items-center gap-3 rounded-2xl border border-[#e5e7eb]/90 bg-white px-5 py-2.5 shadow-[0_8px_30px_rgba(15,23,42,0.06)] transition focus-within:border-[#2563eb]/60 focus-within:shadow-[0_10px_34px_rgba(37,99,235,0.10)]">
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf"
          onChange={(e) => onSelectFile(e.target.files?.[0] ?? null)}
          className="hidden"
        />
        <input
          type="text"
          value={inputText}
          onChange={(e) => onChangeText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              onSubmit();
            }
          }}
          placeholder="Materi apa hari ini..."
          className="flex-1 bg-transparent text-sm text-[#111827] placeholder-[#9ca3af] outline-none sm:text-[15px]"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-[#2563eb] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1d4ed8]"
        >
          <span>Add</span>
          <Plus className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={onSubmit}
          disabled={loading || !hasContent}
          aria-label="Kirim pesan"
          className={cn(
            "flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full transition disabled:cursor-not-allowed disabled:opacity-40",
            hasContent
              ? "bg-[#2563eb] text-white hover:bg-[#1d4ed8]"
              : "text-[#6b7280] hover:bg-[#f3f4f6] hover:text-[#2563eb]"
          )}
        >
          {hasContent ? (
            <Send className="h-4 w-4" />
          ) : (
            <Mic className="h-4 w-4" />
          )}
        </button>
      </div>
    </div>
  );
}
