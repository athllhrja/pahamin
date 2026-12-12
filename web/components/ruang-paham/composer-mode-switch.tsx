"use client";

import { ListChecks, MessageSquare } from "lucide-react";
import type { ComposerMode } from "@/lib/stores/ruang-paham-store";
import { cn } from "@/lib/utils";

interface ComposerModeSwitchProps {
  composerMode: ComposerMode;
  onSelectMode: (mode: ComposerMode) => void;
}

export function ComposerModeSwitch({
  composerMode,
  onSelectMode,
}: ComposerModeSwitchProps) {
  const isChatMode = composerMode === "chat";
  const isTaskMode = composerMode === "task";

  return (
    <div
      role="group"
      aria-label="Mode composer"
      className="z-10 inline-flex items-center justify-center gap-1 rounded-full bg-[#eef4ff] p-1 shadow-[0_6px_24px_rgba(37,99,235,0.12)]"
    >
      <button
        type="button"
        aria-pressed={isChatMode}
        onClick={() => onSelectMode("chat")}
        className={cn(
          "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none",
          isChatMode
            ? "bg-white font-semibold text-[#2563eb] shadow-xs"
            : "text-[#4b5563] hover:text-[#111827]"
        )}
      >
        <MessageSquare className="h-3.5 w-3.5 shrink-0" />
        <span>Chat</span>
      </button>

      <button
        type="button"
        aria-pressed={isTaskMode}
        onClick={() => onSelectMode("task")}
        className={cn(
          "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none",
          isTaskMode
            ? "bg-white font-semibold text-[#2563eb] shadow-xs"
            : "text-[#4b5563] hover:text-[#111827]"
        )}
      >
        <ListChecks className="h-3.5 w-3.5 shrink-0" />
        <span>Tugas</span>
      </button>
    </div>
  );
}
