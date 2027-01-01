"use client";

import { ChatComposer } from "@/components/ruang-paham/chat-composer";
import { AiModeBadge } from "@/components/ruang-paham/cloud-ai-consent-dialog";
import { ComposerModeSwitch } from "@/components/ruang-paham/composer-mode-switch";
import { TaskPromptExamples } from "@/components/ruang-paham/task-prompt-examples";
import { TaskReviewCard } from "@/components/ruang-paham/task-review-card";
import type { AiModeInfo } from "@/lib/ai/client";
import type { ComposerMode } from "@/lib/stores/ruang-paham-store";

interface ChatEmptyViewProps {
  userId: string;
  composerMode: ComposerMode;
  aiMode: AiModeInfo;
  isTaskMode: boolean;
  hasDrafts: boolean;
  hasInputText: boolean;
  onSelectMode: (mode: ComposerMode) => void;
  onSelectExample: (prompt: string) => void;
}

export function ChatEmptyView({
  userId,
  composerMode,
  aiMode,
  isTaskMode,
  hasDrafts,
  hasInputText,
  onSelectMode,
  onSelectExample,
}: ChatEmptyViewProps) {
  return (
    <div className="ui-enter z-10 my-auto flex w-full max-w-2xl shrink-0 flex-col items-center gap-5 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] text-center">
      {!hasDrafts ? (
        <div className="space-y-2.5">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#111827] sm:text-5xl dark:text-foreground">
            Sederhanakan <span className="text-[#2563eb]">Materimu</span>
          </h1>
          <p className="text-sm text-[#6b7280] sm:text-base dark:text-muted-foreground">
            Semua materi jadi lebih mudah dipahami di sini
          </p>
        </div>
      ) : (
        <h1 className="sr-only">Tinjauan draf tugas</h1>
      )}
      <ChatComposer userId={userId} />
      <ComposerModeSwitch composerMode={composerMode} onSelectMode={onSelectMode} />
      {!isTaskMode && !hasDrafts && <AiModeBadge aiMode={aiMode} />}
      {isTaskMode && hasDrafts ? (
        <TaskReviewCard userId={userId} />
      ) : isTaskMode && !hasInputText ? (
        <TaskPromptExamples onSelectExample={onSelectExample} />
      ) : null}
    </div>
  );
}
