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
      className="relative z-10 inline-grid grid-cols-2 items-center gap-1 rounded-full bg-[#eef4ff] p-1 shadow-[0_6px_24px_rgba(37,99,235,0.12)] dark:bg-muted"
    >
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-6px)] rounded-full bg-white shadow-xs transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] dark:bg-card",
          isTaskMode ? "translate-x-[calc(100%+4px)]" : "translate-x-0"
        )}
      />

      <button
        type="button"
        aria-pressed={isChatMode}
        onClick={() => onSelectMode("chat")}
        className={cn(
          "relative z-10 inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none md:min-h-0 md:px-3.5 md:py-1.5",
          isChatMode
            ? "font-semibold text-[#2563eb] dark:text-primary"
            : "text-[#4b5563] hover:text-[#111827] dark:text-muted-foreground dark:hover:text-foreground"
        )}
      >
        <MessageSquare className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Chat</span>
      </button>

      <button
        type="button"
        aria-pressed={isTaskMode}
        onClick={() => onSelectMode("task")}
        className={cn(
          "relative z-10 inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none md:min-h-0 md:px-3.5 md:py-1.5",
          isTaskMode
            ? "font-semibold text-[#2563eb] dark:text-primary"
            : "text-[#4b5563] hover:text-[#111827] dark:text-muted-foreground dark:hover:text-foreground"
        )}
      >
        <ListChecks className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Tugas</span>
      </button>
    </div>
  );
}
