"use client";

import { useEffect, useRef } from "react";
import { Draggable } from "@hello-pangea/dnd";
import { CalendarClock, Check, GripVertical, Pencil, Trash2 } from "lucide-react";
import type { MatrixTaskItem, QuadrantKey } from "@/lib/schemas/matrix";
import {
  formatDeadlineBadge,
  type DeadlineBadgeInfo,
} from "@/lib/utils/classify-task";
import { cn } from "@/lib/utils";

const DEADLINE_TONE_CLASSES: Record<DeadlineBadgeInfo["tone"], string> = {
  overdue: "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300",
  today: "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
  tomorrow: "bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300",
  upcoming: "bg-slate-200/80 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
};

interface TaskCardProps {
  task: MatrixTaskItem;
  index: number;
  quadrantKey: QuadrantKey;
  isHighlighted?: boolean;
  onToggleDone: (taskId: string) => void;
  onRequestEdit: (task: MatrixTaskItem) => void;
  onRequestDelete: (task: MatrixTaskItem) => void;
}

export function TaskCard({
  task,
  index,
  quadrantKey,
  isHighlighted = false,
  onToggleDone,
  onRequestEdit,
  onRequestDelete,
}: TaskCardProps) {
  const deadlineBadge = formatDeadlineBadge(task.tenggat);
  const itemElementRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isHighlighted) {
      itemElementRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, [isHighlighted]);

  return (
    <Draggable draggableId={task.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={(node) => {
            itemElementRef.current = node;
            provided.innerRef(node);
          }}
          {...provided.draggableProps}
          className={cn(
            "group flex items-center justify-between gap-2 rounded-xl bg-[#f3f4f6]/85 px-3.5 py-2.5 transition-[background-color,box-shadow] duration-200 ease-out dark:bg-muted/70",
            snapshot.isDragging
              ? "bg-white shadow-[0_12px_28px_rgba(37,99,235,0.16)] ring-2 ring-[#2563eb]/40 dark:bg-card"
              : isHighlighted
                ? "bg-[#eff6ff] ring-2 ring-[#2563eb]/60 dark:bg-accent/60"
                : "hover:bg-[#eef2f7] dark:hover:bg-muted"
          )}
        >
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <button
              type="button"
              {...provided.dragHandleProps}
              aria-label={`Seret tugas ${task.judul}`}
              className="cursor-grab rounded p-0.5 text-[#9ca3af] opacity-100 transition hover:text-[#4b5563] focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none active:cursor-grabbing md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100 dark:text-muted-foreground dark:hover:text-foreground"
            >
              <GripVertical className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => onToggleDone(task.id)}
              aria-label={`Tandai ${task.judul} ${task.selesai ? "belum selesai" : "selesai"}`}
              className={cn(
                "flex h-4.5 w-4.5 shrink-0 cursor-pointer items-center justify-center rounded border transition-[background-color,border-color,transform] duration-200 focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:ring-offset-1 focus-visible:outline-none active:scale-90",
                task.selesai
                  ? "border-[#2563eb] bg-[#2563eb] text-white"
                  : "border-[#d1d5db] bg-white hover:border-[#2563eb] dark:border-border dark:bg-card"
              )}
            >
              {task.selesai && <Check className="h-3 w-3" />}
            </button>

            <div className="flex min-w-0 flex-1 items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleDone(task.id)}
                className={cn(
                  "min-w-0 flex-1 cursor-pointer truncate rounded text-left text-sm focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none",
                  task.selesai || quadrantKey === "DELETE"
                    ? "text-[#9ca3af] line-through dark:text-muted-foreground"
                    : "text-[#111827] dark:text-foreground"
                )}
              >
                {task.judul}
              </button>
              {deadlineBadge && !task.selesai && (
                <span
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                    DEADLINE_TONE_CLASSES[deadlineBadge.tone]
                  )}
                >
                  <CalendarClock className="h-2.5 w-2.5" />
                  <span>{deadlineBadge.label}</span>
                </span>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => onRequestEdit(task)}
              aria-label={`Edit ${task.judul}`}
              className="cursor-pointer rounded p-1.5 text-[#9ca3af] opacity-100 transition hover:bg-white hover:text-[#2563eb] focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100 dark:text-muted-foreground dark:hover:bg-accent dark:hover:text-primary"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onRequestDelete(task)}
              aria-label={`Hapus ${task.judul}`}
              className="cursor-pointer rounded p-1.5 text-[#9ca3af] opacity-100 transition hover:bg-red-50 hover:text-red-600 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100 dark:text-muted-foreground dark:hover:bg-red-950/40 dark:hover:text-red-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </Draggable>
  );
}
