"use client";

import { useState } from "react";
import { Coffee, FileText, Lightbulb, ListOrdered } from "lucide-react";
import { cn } from "@/lib/utils";
import { ChatComposer } from "@/components/ruang-paham/chat-composer";
import { ChatMessageList } from "@/components/ruang-paham/chat-message-list";

export type ExplanationMode = "santai" | "analogi" | "step-by-step";

export interface ChatMessageItem {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: Array<{ potongan_id: string; halaman: number }>;
  fileName?: string;
}

interface ChatWorkspaceProps {
  messages: ChatMessageItem[];
  loading: boolean;
  activeStyle: ExplanationMode;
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
  onChangeStyle,
  onSend,
}: ChatWorkspaceProps) {
  const [inputText, setInputText] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const isChatMode = messages.length > 0;

  const handleSubmit = async () => {
    if (!inputText.trim() && !selectedFile) return;
    const textToSend = inputText.trim();
    const fileToSend = selectedFile;
    setInputText("");
    setSelectedFile(null);
    await onSend(textToSend, fileToSend);
  };

  const renderModeSwitcher = () => (
    <div className="z-10 inline-flex items-center gap-1 rounded-full border border-[#e5e7eb] bg-white/90 p-1 shadow-xs">
      {STYLE_MODES.map((mode) => {
        const IconComponent = mode.icon;
        const isActive = activeStyle === mode.key;
        return (
          <button
            key={mode.key}
            type="button"
            onClick={() => onChangeStyle(mode.key)}
            className={cn(
              "flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition",
              isActive
                ? "bg-[#eff6ff] font-semibold text-[#2563eb]"
                : "text-[#6b7280] hover:text-[#111827]"
            )}
          >
            <IconComponent className="h-3.5 w-3.5" />
            <span>{mode.label}</span>
          </button>
        );
      })}
    </div>
  );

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
        const file = e.dataTransfer.files?.[0];
        if (file) setSelectedFile(file);
      }}
      className="relative flex flex-1 flex-col items-center overflow-hidden px-6 py-6"
    >
      {dragActive && (
        <div className="absolute inset-4 z-30 flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-[#2563eb] bg-[#eff6ff]/90 backdrop-blur-xs">
          <FileText className="h-12 w-12 text-[#2563eb]" />
          <p className="mt-3 text-base font-semibold text-[#1e40af]">
            Lepaskan file PDF di sini untuk diunggah (maks. 5 MB)
          </p>
        </div>
      )}

      <div className="pointer-events-none absolute top-1/2 left-1/2 h-80 w-80 -translate-x-[75%] -translate-y-1/2 rounded-full bg-rose-200/30 blur-3xl" />
      <div className="pointer-events-none absolute top-1/2 left-1/2 h-80 w-80 -translate-x-[25%] -translate-y-1/2 rounded-full bg-amber-100/45 blur-3xl" />

      {!isChatMode ? (
        <div className="z-10 flex w-full max-w-2xl flex-1 flex-col items-center justify-center gap-8 text-center">
          <div className="space-y-3">
            <h1 className="text-4xl font-extrabold tracking-tight text-[#111827] sm:text-5xl">
              Sederhanakan <span className="text-[#2563eb]">Materimu</span>
            </h1>
            <p className="text-sm text-[#6b7280] sm:text-base">
              Semua materi jadi lebih mudah dipahami di sini
            </p>
          </div>

          <ChatComposer
            inputText={inputText}
            selectedFile={selectedFile}
            loading={loading}
            onChangeText={setInputText}
            onSelectFile={setSelectedFile}
            onSubmit={() => void handleSubmit()}
          />

          {renderModeSwitcher()}
        </div>
      ) : (
        <>
          <div className="z-10 mb-3 flex w-full max-w-3xl justify-center">
            {renderModeSwitcher()}
          </div>

          <ChatMessageList messages={messages} loading={loading} />

          <ChatComposer
            inputText={inputText}
            selectedFile={selectedFile}
            loading={loading}
            onChangeText={setInputText}
            onSelectFile={setSelectedFile}
            onSubmit={() => void handleSubmit()}
          />
        </>
      )}
    </div>
  );
}
