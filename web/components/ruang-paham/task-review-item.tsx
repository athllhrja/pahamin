"use client";

import { useEffect, useRef, useState } from "react";
import { Sparkles, Trash2 } from "lucide-react";
import { DeadlinePicker } from "@/components/tasks/deadline-picker";
import { QuadrantPicker } from "@/components/tasks/quadrant-picker";
import {
  MAX_TASK_TITLE_LENGTH,
  validateTaskTitle,
  type QuadrantKey,
} from "@/lib/schemas/matrix";
import type { DraftTaskItem } from "@/lib/stores/task-draft-store";
import type { ConfirmTaskSuggestion } from "@/lib/tasks/confirm-tasks";
import { cn } from "@/lib/utils";

interface TaskReviewItemProps {
  item: DraftTaskItem;
  autoFocus: boolean;
  disabled: boolean;
  issues?: string[];
  suggestion?: ConfirmTaskSuggestion;
  onFocused: () => void;
  onChangeTitle: (title: string) => void;
  onChangeQuadrant: (quadrant: QuadrantKey) => void;
  onChangeDeadline: (deadline: string | null) => void;
  onApplySuggestion: () => void;
  onRemove: () => void;
}

export function TaskReviewItem({
  item,
  autoFocus,
  disabled,
  issues,
  suggestion,
  onFocused,
  onChangeTitle,
  onChangeQuadrant,
  onChangeDeadline,
  onApplySuggestion,
  onRemove,
}: TaskReviewItemProps) {
  const [isEditing, setIsEditing] = useState(autoFocus || !item.title.trim());
  const [draftTitle, setDraftTitle] = useState(item.title);
  const rowRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!autoFocus) return;
    rowRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    if (isEditing) {
      inputRef.current?.focus();
    } else {
      rowRef.current?.focus();
    }
    onFocused();
  }, [autoFocus, isEditing, onFocused]);

  const titleCheck = validateTaskTitle(isEditing ? draftTitle : item.title);
  const hasServerIssue = Boolean(issues && issues.length > 0);
  const hasError = !titleCheck.ok || hasServerIssue;

  const commitTitle = () => {
    onChangeTitle(draftTitle.trim());
    if (draftTitle.trim().length > 0) {
      setIsEditing(false);
    }
  };

  return (
    <div
      ref={rowRef}
      tabIndex={-1}
      className={cn(
        "flex flex-col gap-2 rounded-xl border bg-[#f9fafb] px-3.5 py-2.5 transition outline-none dark:bg-muted/50",
        hasError
          ? "border-red-400 bg-red-50/40 dark:border-red-700/70 dark:bg-red-950/30"
          : "border-[#e5e7eb] dark:border-border"
      )}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          {isEditing && !disabled ? (
            <input
              ref={inputRef}
              type="text"
              maxLength={MAX_TASK_TITLE_LENGTH}
              value={draftTitle}
              disabled={disabled}
              placeholder="Tulis judul tugas…"
              aria-label="Judul tugas"
              aria-invalid={hasError}
              onChange={(event) => {
                const next = event.target.value;
                setDraftTitle(next);
                onChangeTitle(next);
              }}
              onBlur={commitTitle}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  commitTitle();
                } else if (event.key === "Escape") {
                  setDraftTitle(item.title);
                  if (item.title.trim()) {
                    setIsEditing(false);
                  }
                }
              }}
              className="w-full rounded-lg border border-[#2563eb] bg-white px-2.5 py-1 text-sm text-[#111827] placeholder:text-[#9ca3af] focus:ring-2 focus:ring-[#2563eb]/25 focus:outline-none dark:border-ring dark:bg-card dark:text-foreground dark:placeholder:text-muted-foreground"
            />
          ) : (
            <button
              type="button"
              disabled={disabled}
              onClick={() => {
                setDraftTitle(item.title);
                setIsEditing(true);
              }}
              aria-label={`Ubah judul ${item.title || "tugas"}`}
              className="w-full cursor-pointer truncate rounded text-left text-sm font-medium text-[#111827] hover:text-[#2563eb] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60 dark:text-foreground dark:hover:text-primary"
            >
              <span className="truncate">{item.title || "Tulis judul tugas…"}</span>
            </button>
          )}
          {(item.sourcePage || item.kind === "exam") && (
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              {item.kind === "exam" && (
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                  Ujian / Evaluasi
                </span>
              )}
              {item.sourcePage && (
                <span className="rounded-full bg-[#eff6ff] px-2 py-0.5 text-[10px] font-semibold text-[#2563eb] dark:bg-accent">
                  Sumber Hal. {item.sourcePage}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <QuadrantPicker
            value={item.quadrant}
            disabled={disabled}
            onChange={onChangeQuadrant}
            ariaLabel={`Kuadran untuk ${item.title || "tugas baru"}`}
          />
          <DeadlinePicker
            value={item.deadline}
            disabled={disabled}
            onChange={onChangeDeadline}
            ariaLabel={`Tenggat untuk ${item.title || "tugas baru"}`}
          />
          <button
            type="button"
            disabled={disabled}
            onClick={onRemove}
            aria-label="Hapus tugas"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#9ca3af] transition hover:bg-red-50 hover:text-red-600 focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40 dark:text-muted-foreground dark:hover:bg-red-950/40 dark:hover:text-red-400"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {(!titleCheck.ok || hasServerIssue || suggestion) && (
        <div
          aria-live="polite"
          className="flex flex-wrap items-center justify-between gap-2"
        >
          <div className="flex flex-col gap-0.5 text-sm text-red-600 dark:text-red-400">
            {!titleCheck.ok && <p>{titleCheck.message}</p>}
            {issues?.map((message, idx) => (
              <p key={idx}>{message}</p>
            ))}
          </div>
          {suggestion && (
            <button
              type="button"
              disabled={disabled}
              onClick={onApplySuggestion}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#bfdbfe] bg-[#eff6ff] px-2.5 py-1 text-xs font-semibold text-[#1e40af] transition hover:bg-[#dbeafe] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 dark:border-border dark:bg-accent dark:text-foreground dark:hover:bg-accent/80"
            >
              <Sparkles className="h-3 w-3 text-[#2563eb]" />
              <span>Terapkan saran</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
