"use client";

import { useRef, useState } from "react";
import { FileText, Mic, Send, X } from "lucide-react";
import { toast } from "sonner";
import type { DocumentStatus } from "@/lib/ai/client";
import { MAX_QUESTION_CHARS, MAX_UPLOAD_BYTES } from "@/lib/schemas/ruang-paham";

interface ChatComposerProps {
  loading: boolean;
  activeDocStatus?: DocumentStatus | null;
  selectedFile: File | null;
  onSelectFile: (file: File | null) => void;
  onSubmitMessage: (question: string, file: File | null) => Promise<void>;
}

export function validateSelectedPdf(file: File | null): File | null {
  if (!file) return null;
  const isPdfMime = file.type === "application/pdf";
  const isFallbackPdfExt =
    file.type === "" && file.name.toLowerCase().endsWith(".pdf");
  if (!isPdfMime && !isFallbackPdfExt) {
    toast.error("Hanya berkas berformat PDF yang didukung.");
    return null;
  }
  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    toast.error("Ukuran berkas PDF harus antara 1 byte hingga 5 MB.");
    return null;
  }
  return file;
}

export function ChatComposer({
  loading,
  activeDocStatus,
  selectedFile,
  onSelectFile,
  onSubmitMessage,
}: ChatComposerProps) {
  const [inputText, setInputText] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async () => {
    const trimmed = inputText.trim();
    if (!trimmed && !selectedFile) return;
    if (trimmed.length > MAX_QUESTION_CHARS) {
      toast.error("Pertanyaan maksimal 1000 karakter.");
      return;
    }
    const fileToSend = selectedFile;
    setInputText("");
    onSelectFile(null);
    await onSubmitMessage(trimmed, fileToSend);
  };

  return (
    <div className="z-10 w-full max-w-2xl">
      {selectedFile && (
        <div className="mb-2 inline-flex max-w-full items-center gap-2 rounded-full border border-[#dbeafe] bg-[#eff6ff] px-3.5 py-1.5 text-xs font-medium text-[#1e40af] dark:border-border dark:bg-card dark:text-foreground">
          <FileText className="h-3.5 w-3.5 shrink-0" />
          <span className="min-w-0 truncate">{selectedFile.name}</span>
          <button
            type="button"
            onClick={() => onSelectFile(null)}
            aria-label="Hapus lampiran"
            className="shrink-0 cursor-pointer rounded-full p-0.5 hover:bg-[#dbeafe] dark:hover:bg-accent"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div className="flex h-14 w-full items-center gap-2 rounded-2xl border border-[#e5e7eb] bg-white px-3 shadow-[0_4px_20px_rgba(0,0,0,0.06)] focus-within:border-[#2563eb] sm:gap-3 sm:px-5 dark:border-border dark:bg-card">
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf"
          onChange={(e) => {
            const valid = validateSelectedPdf(e.target.files?.[0] ?? null);
            if (valid) onSelectFile(valid);
            e.target.value = "";
          }}
          className="hidden"
        />
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void handleSubmit();
            }
          }}
          placeholder={
            activeDocStatus === "PROCESSING"
              ? "Menunggu dokumen selesai diproses..."
              : "Materi apa hari ini..."
          }
          className="min-w-0 flex-1 bg-transparent text-sm text-[#111827] placeholder-[#9ca3af] outline-none dark:text-foreground"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="shrink-0 cursor-pointer rounded-full bg-[#2563eb] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#1d4ed8] sm:px-4"
        >
          Add +
        </button>
        <button
          type="button"
          onClick={() =>
            toast.info("Input suara akan hadir pada versi berikutnya. Silakan ketik langsung.")
          }
          aria-label="Input suara (segera hadir)"
          title="Input suara (segera hadir)"
          className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#6b7280] transition hover:bg-[#f3f4f6] hover:text-[#2563eb] dark:text-muted-foreground dark:hover:bg-accent"
        >
          <Mic className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => void handleSubmit()}
          disabled={loading || (!inputText.trim() && !selectedFile)}
          aria-label="Kirim pesan"
          className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#2563eb] transition hover:bg-[#eff6ff] disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-accent"
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
