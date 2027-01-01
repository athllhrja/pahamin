"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, FileText, History, Loader2, RotateCcw, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { MarkdownContent } from "@/components/ruang-paham/markdown-content";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { ChatMessageItem } from "@/lib/stores/ruang-paham-store";

interface ChatMessageListProps {
  messages: ChatMessageItem[];
  activeDocVersion?: number;
  loading: boolean;
  loadingLabel?: string;
  hasOlderMessages: boolean;
  loadingOlderMessages: boolean;
  onLoadOlder: () => void;
  onRegenerate: () => void;
}

export function ChatMessageList({
  messages,
  activeDocVersion,
  loading,
  loadingLabel = "PahaMIn sedang memproses materi…",
  hasOlderMessages,
  loadingOlderMessages,
  onLoadOlder,
  onRegenerate,
}: ChatMessageListProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const topSentinelRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const lastMessageIdRef = useRef<string | null>(null);

  useEffect(() => {
    const sentinel = topSentinelRef.current;
    if (!sentinel || !hasOlderMessages) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !loadingOlderMessages) {
          onLoadOlder();
        }
      },
      { rootMargin: "60px" }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasOlderMessages, loadingOlderMessages, onLoadOlder]);

  useEffect(() => {
    const latestId = messages[messages.length - 1]?.id ?? null;
    if (latestId !== lastMessageIdRef.current || loading) {
      lastMessageIdRef.current = latestId;
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, loading]);

  const handleCopy = async (message: ChatMessageItem) => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopiedId(message.id);
      toast.success("Jawaban disalin.");
      setTimeout(() => {
        setCopiedId((prev) => (prev === message.id ? null : prev));
      }, 1500);
    } catch (error: unknown) {
      console.error("Gagal menyalin teks jawaban:", error);
      toast.error("Gagal menyalin jawaban.");
    }
  };

  return (
    <TooltipProvider>
      <div className="matrix-scroll touch-pan-y z-10 mb-3 flex min-h-[140px] w-full max-w-3xl flex-1 flex-col gap-5 overflow-y-auto overscroll-contain px-0.5 py-2.5 sm:gap-6 sm:px-2 sm:py-3">
        {hasOlderMessages && (
          <div
            ref={topSentinelRef}
            className="flex items-center justify-center py-2"
          >
            {loadingOlderMessages && (
              <Loader2 className="h-4 w-4 animate-spin text-[#2563eb]" />
            )}
          </div>
        )}

        {messages.map((msg, index) => {
          const isLastAssistant =
            msg.role === "assistant" && index === messages.length - 1;

          return msg.role === "user" ? (
            <div key={msg.id} className="ui-enter flex flex-col items-end gap-2">
              {msg.fileName && (
                <div className="inline-flex w-fit max-w-[210px] flex-col gap-1.5 rounded-xl bg-[#e5e7eb]/85 px-3.5 py-2.5 text-left dark:bg-muted">
                  <span className="truncate text-xs font-medium text-[#374151] dark:text-foreground">
                    {msg.fileName}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#6b7280] dark:text-muted-foreground">
                    <FileText className="h-3.5 w-3.5 shrink-0" />
                    <span>PDF</span>
                  </span>
                </div>
              )}
              {msg.content.trim().length > 0 && (
                <div className="max-w-[88%] rounded-2xl border border-[#dbeafe]/80 bg-white px-4 py-3 text-sm leading-relaxed text-[#374151] shadow-[0_6px_22px_rgba(37,99,235,0.08)] transition-shadow duration-200 hover:shadow-[0_8px_26px_rgba(37,99,235,0.12)] sm:max-w-[82%] sm:px-5 sm:py-3.5 sm:text-[15px] dark:border-border dark:bg-card dark:text-foreground">
                  <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                </div>
              )}
            </div>
          ) : (
            <div key={msg.id} className="ui-enter flex w-full flex-col items-start">
              <div className="w-full min-w-0 max-w-3xl px-1">
                {activeDocVersion !== undefined && msg.docVersion !== undefined && msg.docVersion < activeDocVersion && (
                  <div className="mb-1.5 mr-1.5 inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-muted dark:text-muted-foreground">
                    <History className="h-3 w-3" />
                    <span>Riwayat Versi v{msg.docVersion}</span>
                  </div>
                )}
                {msg.isInsufficientContext && (
                  <div className="mb-1.5 inline-flex items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
                    Di luar cakupan materi
                  </div>
                )}
                <MarkdownContent content={msg.content} />

                {msg.sources && msg.sources.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[#e5e7eb]/80 pt-2.5 dark:border-border">
                    {msg.sources.map((src) => (
                      <Tooltip key={src.potongan_id}>
                        <TooltipTrigger className="cursor-pointer rounded-md bg-[#eff6ff] px-2 py-0.5 text-[11px] font-medium text-[#2563eb] transition hover:bg-[#dbeafe] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none dark:bg-accent dark:text-foreground">
                          Halaman {src.halaman}
                        </TooltipTrigger>
                        <TooltipContent>
                          {src.cuplikan
                            ? src.cuplikan
                            : `Referensi dari halaman ${src.halaman} pada dokumen aktif`}
                        </TooltipContent>
                      </Tooltip>
                    ))}
                  </div>
                )}

                <div className="mt-2.5 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void handleCopy(msg)}
                    className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1 rounded-lg px-3 py-2 text-[11px] font-medium text-[#6b7280] transition hover:bg-[#f3f4f6] hover:text-[#111827] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none md:min-h-0 md:min-w-0 md:px-2 md:py-1 dark:text-muted-foreground dark:hover:bg-accent dark:hover:text-foreground"
                  >
                    {copiedId === msg.id ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{copiedId === msg.id ? "Disalin" : "Salin"}</span>
                  </button>

                  {isLastAssistant && (
                    <button
                      type="button"
                      disabled={loading}
                      onClick={onRegenerate}
                      className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1 rounded-lg px-3 py-2 text-[11px] font-medium text-[#6b7280] transition hover:bg-[#f3f4f6] hover:text-[#111827] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40 md:min-h-0 md:min-w-0 md:px-2 md:py-1 dark:text-muted-foreground dark:hover:bg-accent dark:hover:text-foreground"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Coba lagi</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {loading && (
          <div
            aria-live="polite"
            aria-busy="true"
            className="flex items-center gap-2 px-1 text-xs font-medium text-[#6b7280] dark:text-muted-foreground"
          >
            <Sparkles className="h-4 w-4 animate-spin text-[#2563eb]" />
            <span>{loadingLabel}</span>
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </TooltipProvider>
  );
}
