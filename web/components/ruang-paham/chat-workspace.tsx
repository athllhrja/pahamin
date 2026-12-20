"use client";

import { useState, type ReactNode } from "react";
import { Coffee, FileText, Lightbulb, ListOrdered } from "lucide-react";
import {
  ChatComposer,
  validateSelectedPdf,
} from "@/components/ruang-paham/chat-composer";
import {
  ChatMessageList,
  type ChatMessageItem,
} from "@/components/ruang-paham/chat-message-list";
import type { DocumentStatus } from "@/lib/ai/client";
import type { ExplanationMode } from "@/lib/schemas/ruang-paham";

export type { ExplanationMode } from "@/lib/schemas/ruang-paham";
export type { ChatMessageItem };

interface ChatWorkspaceProps {
  messages: ChatMessageItem[];
  loading: boolean;
  activeStyle: ExplanationMode;
  activeDocStatus?: DocumentStatus | null;
  statusBanner?: ReactNode;
  onChangeStyle: (mode: ExplanationMode) => void;
  onSend: (question: string, file: File | null) => Promise<void>;
}

const STYLE_MODES: Array<{
  key: ExplanationMode;
  label: string;
  icon: typeof Coffee;
}> = [
  { key: "santai", label: "Santai", icon: Coffee },
  { key: "analogi", label: "Analogi", icon: Lightbulb },
  { key: "step-by-step", label: "Step-by-step", icon: ListOrdered },
];

export function ChatWorkspace({
  messages,
  loading,
  activeStyle,
  activeDocStatus,
  statusBanner,
  onChangeStyle,
  onSend,
}: ChatWorkspaceProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const isChatMode = messages.length > 0;

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragActive(true);
      }}
      onDragLeave={(e) => {
        e.preventDefault();
        setDragActive(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDragActive(false);
        const valid = validateSelectedPdf(e.dataTransfer.files?.[0] ?? null);
        if (valid) setSelectedFile(valid);
      }}
      className="relative flex min-w-0 flex-1 flex-col items-center justify-between overflow-hidden px-3 py-4 sm:px-6 sm:py-6"
    >
      {dragActive && (
        <div className="absolute inset-4 z-30 flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-[#2563eb] bg-[#eff6ff]/90 backdrop-blur-xs">
          <FileText className="h-12 w-12 text-[#2563eb]" />
          <p className="mt-3 text-center text-base font-semibold text-[#1e40af]">
            Lepaskan file PDF di sini untuk diunggah (maks. 5 MB)
          </p>
        </div>
      )}

      <div className="pointer-events-none absolute top-1/3 h-72 w-72 -translate-x-40 rounded-full bg-pink-200/30 blur-3xl dark:bg-pink-900/20" />
      <div className="pointer-events-none absolute top-1/3 h-72 w-72 translate-x-40 rounded-full bg-yellow-200/30 blur-3xl dark:bg-amber-900/20" />

      <div className="z-10 flex max-w-full flex-wrap items-center justify-center gap-1 rounded-2xl border border-[#dbeafe] bg-[#eff6ff]/90 p-1 shadow-xs sm:rounded-full dark:border-border dark:bg-card">
        {STYLE_MODES.map((mode) => {
          const IconComponent = mode.icon;
          const isActive = activeStyle === mode.key;
          return (
            <button
              key={mode.key}
              type="button"
              onClick={() => onChangeStyle(mode.key)}
              className={`flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition sm:px-4 ${
                isActive
                  ? "bg-white font-semibold text-[#2563eb] shadow-xs dark:bg-accent dark:text-foreground"
                  : "text-[#6b7280] hover:text-[#111827] dark:text-muted-foreground dark:hover:text-foreground"
              }`}
            >
              <IconComponent className="h-3.5 w-3.5" />
              <span>{mode.label}</span>
            </button>
          );
        })}
      </div>

      {statusBanner}

      {!isChatMode ? (
        <div className="z-10 flex flex-1 flex-col items-center justify-center px-2 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-[#111827] sm:text-5xl dark:text-foreground">
            Sederhanakan <span className="text-[#2563eb]">Materimu</span>
          </h1>
          <p className="mt-3 text-sm text-[#6b7280] sm:text-base dark:text-muted-foreground">
            Semua materi jadi lebih mudah dipahami di sini
          </p>
        </div>
      ) : (
        <ChatMessageList messages={messages} loading={loading} />
      )}

      <ChatComposer
        loading={loading}
        activeDocStatus={activeDocStatus}
        selectedFile={selectedFile}
        onSelectFile={setSelectedFile}
        onSubmitMessage={onSend}
      />
    </div>
  );
}
