"use client";

import { FileText, Sparkles } from "lucide-react";
import type { SourceItem } from "@/lib/ai/client";

export interface ChatMessageItem {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: SourceItem[];
  fileName?: string;
  isInsufficientContext?: boolean;
}

interface ChatMessageListProps {
  messages: ChatMessageItem[];
  loading: boolean;
}

function getUniqueSortedPages(sources: SourceItem[]): number[] {
  return Array.from(new Set(sources.map((src) => src.halaman))).sort(
    (a, b) => a - b
  );
}

export function ChatMessageList({ messages, loading }: ChatMessageListProps) {
  return (
    <div className="z-10 my-4 flex w-full max-w-3xl flex-1 flex-col gap-4 overflow-y-auto rounded-3xl border border-[#e5e7eb] bg-white/90 p-6 shadow-xs">
      {messages.map((msg) => {
        const uniquePages = msg.sources
          ? getUniqueSortedPages(msg.sources)
          : [];
        return (
          <div
            key={msg.id}
            className={`flex gap-3 ${
              msg.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            {msg.role === "assistant" && (
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#eff6ff] text-[#2563eb]">
                <Sparkles className="h-4 w-4" />
              </div>
            )}
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-[#2563eb] text-white"
                  : "border border-[#e5e7eb] bg-[#f8fafc] text-[#111827]"
              }`}
            >
              {msg.fileName && (
                <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-lg bg-black/10 px-2.5 py-1 text-xs">
                  <FileText className="h-3.5 w-3.5" />
                  <span>{msg.fileName}</span>
                </div>
              )}
              {msg.isInsufficientContext && (
                <div className="mb-1.5 inline-flex items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800">
                  Di luar cakupan materi
                </div>
              )}
              <p className="whitespace-pre-wrap">{msg.content}</p>
              {uniquePages.length > 0 && (
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-[#e5e7eb] pt-2">
                  <span className="text-[11px] font-medium text-[#6b7280]">
                    Sumber:
                  </span>
                  {uniquePages.map((pageNumber) => (
                    <span
                      key={pageNumber}
                      className="rounded-md bg-[#eff6ff] px-2 py-0.5 text-[11px] font-medium text-[#2563eb]"
                    >
                      Halaman {pageNumber}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      })}
      {loading && (
        <div
          aria-live="polite"
          aria-busy="true"
          className="flex items-center gap-2 text-xs text-[#6b7280]"
        >
          <Sparkles className="h-4 w-4 animate-spin text-[#2563eb]" />
          <span>PahaMIn sedang memproses materi...</span>
        </div>
      )}
    </div>
  );
}
