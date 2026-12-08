"use client";

import { FileText, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ChatMessageItem } from "@/components/ruang-paham/chat-workspace";

interface ChatMessageListProps {
  messages: ChatMessageItem[];
  loading: boolean;
}

export function ChatMessageList({ messages, loading }: ChatMessageListProps) {
  return (
    <div className="z-10 mb-4 flex w-full max-w-3xl flex-1 flex-col gap-6 overflow-y-auto px-2 py-4">
      {messages.map((msg) => (
        <div
          key={msg.id}
          className={cn(
            "flex gap-3.5",
            msg.role === "user" ? "justify-end" : "justify-start"
          )}
        >
          {msg.role === "assistant" && (
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#eff6ff] text-[#2563eb]">
              <Sparkles className="h-4 w-4" />
            </div>
          )}
          <div
            className={cn(
              "max-w-[82%] text-sm leading-relaxed sm:text-[15px]",
              msg.role === "user"
                ? "rounded-2xl border border-[#dbeafe] bg-white px-5 py-3.5 text-[#111827] shadow-[0_6px_22px_rgba(37,99,235,0.08)]"
                : "rounded-2xl bg-white/80 px-5 py-4 text-[#374151] shadow-xs"
            )}
          >
            {msg.fileName && (
              <div className="mb-2 inline-flex items-center gap-1.5 rounded-lg bg-[#eff6ff] px-2.5 py-1 text-xs font-medium text-[#2563eb]">
                <FileText className="h-3.5 w-3.5" />
                <span>{msg.fileName}</span>
              </div>
            )}
            <p className="whitespace-pre-wrap">{msg.content}</p>
            {msg.sources && msg.sources.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[#e5e7eb] pt-2.5">
                {msg.sources.map((src) => (
                  <span
                    key={src.potongan_id}
                    className="rounded-md bg-[#eff6ff] px-2 py-0.5 text-[11px] font-medium text-[#2563eb]"
                  >
                    Halaman {src.halaman}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      ))}
      {loading && (
        <div
          aria-live="polite"
          aria-busy="true"
          className="flex items-center gap-2 pl-11 text-xs font-medium text-[#6b7280]"
        >
          <Sparkles className="h-4 w-4 animate-spin text-[#2563eb]" />
          <span>PahaMIn sedang memproses materi...</span>
        </div>
      )}
    </div>
  );
}
