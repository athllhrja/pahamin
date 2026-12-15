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
  if (file.type !== "application/pdf") {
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
        <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-[#dbeafe] bg-[#eff6ff] px-3.5 py-1.5 text-xs font-medium text-[#1e40af]">
          <FileText className="h-3.5 w-3.5" />
          <span className="max-w-xs truncate">{selectedFile.name}</span>
          <button
            type="button"
            onClick={() => onSelectFile(null)}
            aria-label="Hapus lampiran"
            className="cursor-pointer rounded-full p-0.5 hover:bg-[#dbeafe]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div className="flex h-14 w-full items-center gap-3 rounded-2xl border border-[#e5e7eb] bg-white px-5 shadow-[0_4px_20px_rgba(0,0,0,0.06)] focus-within:border-[#2563eb]">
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
          className="flex-1 bg-transparent text-sm text-[#111827] placeholder-[#9ca3af] outline-none"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="cursor-pointer rounded-full bg-[#2563eb] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#1d4ed8]"
        >
          Add +
        </button>
        <button
          type="button"
          onClick={() => void handleSubmit()}
          disabled={loading || (!inputText.trim() && !selectedFile)}
          aria-label="Kirim pesan"
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#6b7280] transition hover:bg-[#f3f4f6] hover:text-[#2563eb] disabled:opacity-40"
        >
          {inputText.trim() || selectedFile ? (
            <Send className="h-4 w-4 text-[#2563eb]" />
          ) : (
            <Mic className="h-4 w-4" />
          )}
        </button>
      </div>
    </div>
  );
}
