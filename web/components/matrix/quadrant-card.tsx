"use client";

import { Draggable, Droppable } from "@hello-pangea/dnd";
import { Check, GripVertical, Pencil, Trash2 } from "lucide-react";
import { cn } from "cn";
import { QUADRANT_CONFIG } from "@/lib/matrix/quadrants";
import type { MatrixTaskItem, QuadrantKey } from "@/types/domain";

interface QuadrantCardProps {
  quad: (typeof QUADRANT_CONFIG)[number];
  tasks: MatrixTaskItem[];
  onToggleDone: (taskId: string) => void;
  onMoveQuadrant: (taskId: string, targetKey: QuadrantKey) => void;
  onEditTask: (task: MatrixTaskItem) => void;
  onDeleteTask: (task: MatrixTaskItem) => void;
}

export function QuadrantCard({
  quad,
  tasks,
  onToggleDone,
  onMoveQuadrant,
  onEditTask,
  onDeleteTask,
}: QuadrantCardProps) {
  const IconComp = quad.icon;

  return (
    <div
      className={cn(
        "flex min-w-0 flex-col rounded-2xl border border-[#e5e7eb] bg-white p-4 shadow-xs sm:p-5 dark:border-border dark:bg-card",
        quad.borderClass
      )}
    >
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-start gap-3">
          <div
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-xl",
              quad.iconClass
            )}
          >
            <IconComp className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-[#111827] dark:text-foreground">{quad.label}</h3>
            <p className="text-[11px] font-medium tracking-wider text-[#6b7280] uppercase dark:text-muted-foreground">
              {quad.desc}
            </p>
          </div>
        </div>
        <span
          className={cn(
            "rounded-lg px-2.5 py-1 text-xs font-semibold",
            quad.badgeClass
          )}
        >
          {tasks.length} Tasks
        </span>
      </div>

      <Droppable droppableId={quad.key}>
        {(dropProvided, dropSnapshot) => (
          <div
            ref={dropProvided.innerRef}
            {...dropProvided.droppableProps}
            className={cn(
              "flex min-h-[112px] flex-1 flex-col gap-2 rounded-xl transition-colors",
              dropSnapshot.isDraggingOver && "bg-[#eff6ff]/60 p-1.5"
            )}
          >
            {tasks.length === 0 && !dropSnapshot.isDraggingOver ? (
              <div className="flex flex-1 items-center justify-center text-xs text-[#6b7280] italic">
                Belum ada tugas
              </div>
            ) : (
              tasks.map((task, index) => (
                <Draggable key={task.id} draggableId={task.id} index={index}>
                  {(dragProvided, dragSnapshot) => (
                    <div
                      ref={dragProvided.innerRef}
                      {...dragProvided.draggableProps}
                      className={cn(
                        "flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e5e7eb] bg-[#f9fafb] px-3 py-2.5 transition dark:border-border dark:bg-background",
                        dragSnapshot.isDragging && "bg-white shadow-md ring-1 ring-[#2563eb] dark:bg-card"
                      )}
                    >
                      <button
                        type="button"
                        aria-label={`Seret ${task.judul}`}
                        {...dragProvided.dragHandleProps}
                        className="shrink-0 cursor-grab text-[#9ca3af] hover:text-[#6b7280] active:cursor-grabbing"
                      >
                        <GripVertical className="h-4 w-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleDone(task.id)}
                        className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-left"
                      >
                        <span
                          className={cn(
                            "flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border",
                            task.selesai
                              ? "border-[#2563eb] bg-[#2563eb] text-white"
                              : "border-[#d1d5db] bg-white dark:border-border dark:bg-card"
                          )}
                        >
                          {task.selesai && <Check className="h-3 w-3" />}
                        </span>
                        <span
                          className={cn(
                            "min-w-0 text-sm break-words",
                            task.selesai || quad.key === "DELETE"
                              ? "text-[#6b7280] line-through dark:text-muted-foreground"
                              : "text-[#111827] dark:text-foreground"
                          )}
                        >
                          {task.judul}
                        </span>
                      </button>

                      <div className="flex shrink-0 items-center gap-1">
                        <select
                          aria-label={`Pindahkan ${task.judul}`}
                          value={quad.key}
                          onChange={(e) =>
                            onMoveQuadrant(task.id, e.target.value as QuadrantKey)
                          }
                          className="rounded-md border border-[#e5e7eb] bg-white px-2 py-1 text-[11px] font-medium text-[#4b5563] dark:border-border dark:bg-card dark:text-foreground"
                        >
                          {QUADRANT_CONFIG.map((opt) => (
                            <option key={opt.key} value={opt.key}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => onEditTask(task)}
                          aria-label={`Ubah ${task.judul}`}
                          className="cursor-pointer rounded-md p-1.5 text-[#6b7280] hover:bg-[#eff6ff] hover:text-[#2563eb]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteTask(task)}
                          aria-label={`Hapus ${task.judul}`}
                          className="cursor-pointer rounded-md p-1.5 text-[#6b7280] hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </Draggable>
              ))
            )}
            {dropProvided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  );
}
