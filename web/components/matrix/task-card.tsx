"use client";

import { useState } from "react";
import { Draggable } from "@hello-pangea/dnd";
import {
  CalendarClock,
  Check,
  GripVertical,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import type { MatrixTaskItem, QuadrantKey } from "@/lib/schemas/matrix";
import {
  formatDeadlineBadge,
  type DeadlineBadgeInfo,
} from "@/lib/utils/classify-task";
import { cn } from "@/lib/utils";

const DEADLINE_TONE_CLASSES: Record<DeadlineBadgeInfo["tone"], string> = {
  overdue: "bg-red-100 text-red-700",
  today: "bg-amber-100 text-amber-800",
  tomorrow: "bg-blue-100 text-blue-700",
  upcoming: "bg-slate-200/80 text-slate-600",
};

interface TaskCardProps {
  task: MatrixTaskItem;
  index: number;
  quadrantKey: QuadrantKey;
  onToggleDone: (taskId: string) => void;
  onEditTitle: (taskId: string, nextTitle: string) => Promise<boolean>;
  onRequestDelete: (task: MatrixTaskItem) => void;
}

export function TaskCard({
  task,
  index,
  quadrantKey,
  onToggleDone,
  onEditTitle,
  onRequestDelete,
}: TaskCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(task.judul);
  const [isSaving, setIsSaving] = useState(false);
  const deadlineBadge = formatDeadlineBadge(task.tenggat);

  const handleSaveEdit = async () => {
    if (isSaving) {
      return;
    }
    setIsSaving(true);
    try {
      const ok = await onEditTitle(task.id, draftTitle);
      if (ok) {
        setIsEditing(false);
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Draggable draggableId={task.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          className={cn(
            "group flex items-center justify-between gap-2 rounded-xl bg-[#f3f4f6]/85 px-3.5 py-2.5 transition",
            snapshot.isDragging
              ? "bg-white shadow-[0_12px_28px_rgba(37,99,235,0.16)] ring-2 ring-[#2563eb]/40"
              : "hover:bg-[#eef2f7]"
          )}
        >
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <span
              {...provided.dragHandleProps}
              aria-label={`Seret tugas ${task.judul}`}
              className="cursor-grab text-[#9ca3af] opacity-0 transition group-hover:opacity-100 active:cursor-grabbing"
            >
              <GripVertical className="h-3.5 w-3.5" />
            </span>

            <button
              type="button"
              onClick={() => onToggleDone(task.id)}
              aria-label={`Tandai ${task.judul} ${task.selesai ? "belum selesai" : "selesai"}`}
              className={cn(
                "flex h-4.5 w-4.5 shrink-0 cursor-pointer items-center justify-center rounded border transition",
                task.selesai
                  ? "border-[#2563eb] bg-[#2563eb] text-white"
                  : "border-[#d1d5db] bg-white hover:border-[#2563eb]"
              )}
            >
              {task.selesai && <Check className="h-3 w-3" />}
            </button>

            {isEditing ? (
              <input
                type="text"
                autoFocus
                value={draftTitle}
                disabled={isSaving}
                onChange={(event) => setDraftTitle(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    void handleSaveEdit();
                  } else if (event.key === "Escape") {
                    setDraftTitle(task.judul);
                    setIsEditing(false);
                  }
                }}
                className="min-w-0 flex-1 rounded-md border border-[#2563eb] bg-white px-2 py-0.5 text-sm text-[#111827] outline-none"
              />
            ) : (
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleDone(task.id)}
                  className={cn(
                    "min-w-0 flex-1 cursor-pointer truncate text-left text-sm",
                    task.selesai || quadrantKey === "DELETE"
                      ? "text-[#9ca3af] line-through"
                      : "text-[#111827]"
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
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {isEditing ? (
              <>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => void handleSaveEdit()}
                  aria-label="Simpan perubahan judul"
                  className="cursor-pointer rounded p-1 text-emerald-600 transition hover:bg-emerald-50"
                >
                  <Check className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDraftTitle(task.judul);
                    setIsEditing(false);
                  }}
                  aria-label="Batal ubah judul"
                  className="cursor-pointer rounded p-1 text-[#6b7280] transition hover:bg-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setDraftTitle(task.judul);
                    setIsEditing(true);
                  }}
                  aria-label={`Ubah ${task.judul}`}
                  className="cursor-pointer rounded p-1 text-[#9ca3af] opacity-100 transition hover:bg-white hover:text-[#2563eb] md:opacity-0 md:group-hover:opacity-100"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onRequestDelete(task)}
                  aria-label={`Hapus ${task.judul}`}
                  className="cursor-pointer rounded p-1 text-[#9ca3af] opacity-100 transition hover:bg-red-50 hover:text-red-600 md:opacity-0 md:group-hover:opacity-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </Draggable>
  );
}
