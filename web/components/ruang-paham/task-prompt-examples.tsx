"use client";

import { Sparkles } from "lucide-react";
import { TASK_EXAMPLE_PROMPTS } from "@/lib/tasks/parse-tasks";

interface TaskPromptExamplesProps {
  onSelectExample: (prompt: string) => void;
}

export function TaskPromptExamples({
  onSelectExample,
}: TaskPromptExamplesProps) {
  return (
    <div className="z-10 flex w-full max-w-2xl flex-col gap-2 text-left">
      {TASK_EXAMPLE_PROMPTS.map((example) => (
        <button
          key={example}
          type="button"
          onClick={() => onSelectExample(example)}
          className="flex w-full cursor-pointer items-start gap-2.5 rounded-2xl border border-[#e5e7eb]/90 bg-white/90 px-4 py-2.5 text-left text-xs leading-relaxed text-[#4b5563] shadow-2xs transition hover:border-[#bfdbfe] hover:bg-[#eff6ff]/60 hover:text-[#111827] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none sm:text-[13px] dark:border-border dark:bg-card dark:text-muted-foreground dark:hover:border-ring dark:hover:bg-accent dark:hover:text-foreground"
        >
          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2563eb]" />
          <span>{example}</span>
        </button>
      ))}
    </div>
  );
}
