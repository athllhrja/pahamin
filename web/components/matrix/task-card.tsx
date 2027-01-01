"use client";

import { useEffect, useRef } from "react";
import { Draggable } from "@hello-pangea/dnd";
import {
  Archive,
  ArchiveRestore,
  Check,
  GripVertical,
  Pencil,
  Play,
  Trash2,
} from "lucide-react";
import { TaskCardMetaRow } from "@/components/matrix/task-card-meta";
import type { CourseItem } from "@/lib/schemas/academic";
import {
  getNormalizedTaskStatus,
  type MatrixTaskItem,
  type QuadrantKey,
  type TaskStatus,
} from "@/lib/schemas/matrix";
import { formatDeadlineBadge } from "@/lib/tasks/classify-task";
import { cn } from "@/lib/utils";

interface TaskCardProps {
  task: MatrixTaskItem;
  index: number;
  quadrantKey: QuadrantKey;
  isHighlighted?: boolean;
  isUpdating?: boolean;
  course?: CourseItem | null;
  blockedByTitle?: string | null;
  onToggleDone: (taskId: string) => void;
  onSetStatus?: (taskId: string, nextStatus: TaskStatus) => void;
  onEscalateDo?: (taskId: string) => void;
  onRequestArchive?: (task: MatrixTaskItem) => void;
  onRequestEdit: (task: MatrixTaskItem) => void;
  onRequestDelete: (task: MatrixTaskItem) => void;
}

export function TaskCard({
  task, index, quadrantKey, isHighlighted = false, isUpdating = false, course = null, blockedByTitle = null,
  onToggleDone, onSetStatus, onEscalateDo, onRequestArchive, onRequestEdit, onRequestDelete,
}: TaskCardProps) {
  const status = getNormalizedTaskStatus(task);
  const isActive = status === "TODO" || status === "IN_PROGRESS";
  const deadlineBadge = formatDeadlineBadge(task.tenggat);
  const showDeadline = Boolean(deadlineBadge && isActive);
  const canEscalate = quadrantKey === "DECIDE" && isActive && deadlineBadge?.tone === "overdue" && Boolean(onEscalateDo);
  const linkedDocIds = task.linkedDocIds ?? [];
  const itemElementRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isHighlighted) {
      itemElementRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [isHighlighted]);

  const hasMetaRow =
    Boolean(course) ||
    showDeadline ||
    canEscalate ||
    Boolean(blockedByTitle && isActive) ||
    Boolean(task.estimasiMenit) ||
    Boolean(task.aturanUlang) ||
    status === "IN_PROGRESS" ||
    status === "ARCHIVED" ||
    linkedDocIds.length > 0;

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
            "group flex flex-col gap-1.5 rounded-xl bg-[#f3f4f6]/85 px-3.5 py-2.5 transition-[background-color,box-shadow] duration-200 ease-out dark:bg-muted/70",
            snapshot.isDragging
              ? "bg-white shadow-[0_12px_28px_rgba(37,99,235,0.16)] ring-2 ring-[#2563eb]/40 dark:bg-card"
              : isHighlighted
                ? "bg-[#eff6ff] ring-2 ring-[#2563eb]/60 dark:bg-accent/60"
                : "hover:bg-[#eef2f7] dark:hover:bg-muted"
          )}
        >
          <div className="flex items-start justify-between gap-1.5 sm:items-center sm:gap-2">
            <div className="flex min-w-0 flex-1 items-start gap-2 sm:items-center sm:gap-2.5">
              <button
                type="button"
                {...provided.dragHandleProps}
                aria-label={`Seret tugas ${task.judul}`}
                className="mt-0.5 cursor-grab rounded p-0.5 text-[#9ca3af] opacity-100 transition hover:text-[#4b5563] focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none active:cursor-grabbing sm:mt-0 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100 dark:text-muted-foreground dark:hover:text-foreground"
              >
                <GripVertical className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                disabled={isUpdating}
                onClick={() => onToggleDone(task.id)}
                aria-label={`Tandai ${task.judul} ${task.selesai ? "belum selesai" : "selesai"}`}
                className={cn(
                  "mt-0.5 flex h-4.5 w-4.5 shrink-0 cursor-pointer items-center justify-center rounded border transition-[background-color,border-color,transform] duration-200 focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:ring-offset-1 focus-visible:outline-none active:scale-90 disabled:cursor-wait disabled:opacity-60 sm:mt-0",
                  task.selesai
                    ? "border-[#2563eb] bg-[#2563eb] text-white"
                    : "border-[#d1d5db] bg-white hover:border-[#2563eb] dark:border-border dark:bg-card"
                )}
              >
                {task.selesai && <Check className="h-3 w-3" />}
              </button>

              <button
                type="button"
                disabled={isUpdating}
                onClick={() => onToggleDone(task.id)}
                className={cn(
                  "line-clamp-2 min-w-0 flex-1 cursor-pointer break-words rounded text-left text-sm leading-snug focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none disabled:cursor-wait disabled:opacity-60 sm:line-clamp-none sm:truncate",
                  task.selesai || quadrantKey === "DELETE"
                    ? "text-[#9ca3af] line-through dark:text-muted-foreground"
                    : "text-[#111827] dark:text-foreground"
                )}
              >
                {task.judul}
              </button>
            </div>

            <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
              {onSetStatus && isActive && (
                <button
                  type="button"
                  disabled={isUpdating}
                  onClick={() => onSetStatus(task.id, status === "TODO" ? "IN_PROGRESS" : "TODO")}
                  aria-label={`Ubah progres ${task.judul}`}
                  title={status === "TODO" ? "Tandai Sedang Dikerjakan" : "Kembalikan ke Belum Mulai"}
                  className={cn(
                    "cursor-pointer rounded p-1.5 opacity-100 transition focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none disabled:cursor-wait disabled:opacity-50 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100",
                    status === "IN_PROGRESS"
                      ? "bg-[#eff6ff] text-[#2563eb] opacity-100 dark:bg-accent"
                      : "text-[#9ca3af] hover:bg-white hover:text-[#2563eb] dark:hover:bg-accent"
                  )}
                >
                  <Play className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => onRequestEdit(task)}
                aria-label={`Edit ${task.judul}`}
                className="cursor-pointer rounded p-1.5 text-[#9ca3af] opacity-100 transition hover:bg-white hover:text-[#2563eb] focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100 dark:text-muted-foreground dark:hover:bg-accent dark:hover:text-primary"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              {onRequestArchive && (
                <button
                  type="button"
                  disabled={isUpdating}
                  onClick={() => (status === "ARCHIVED" ? onSetStatus?.(task.id, "TODO") : onRequestArchive(task))}
                  aria-label={status === "ARCHIVED" ? `Pulihkan ${task.judul}` : `Arsipkan ${task.judul}`}
                  className="cursor-pointer rounded p-1.5 text-[#9ca3af] opacity-100 transition hover:bg-white hover:text-[#2563eb] focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none disabled:cursor-wait disabled:opacity-50 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100 dark:text-muted-foreground dark:hover:bg-accent"
                >
                  {status === "ARCHIVED" ? <ArchiveRestore className="h-3.5 w-3.5" /> : <Archive className="h-3.5 w-3.5" />}
                </button>
              )}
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

          {hasMetaRow && (
            <TaskCardMetaRow
              taskId={task.id} status={status} showDeadline={showDeadline}
              deadlineBadge={deadlineBadge} canEscalate={canEscalate}
              course={course} linkedDocIds={linkedDocIds}
              estimasiMenit={task.estimasiMenit} aturanUlang={task.aturanUlang}
              blockedByTitle={blockedByTitle} onEscalateDo={onEscalateDo}
            />
          )}
        </div>
      )}
    </Draggable>
  );
}
