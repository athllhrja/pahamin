"use client";

import { Droppable } from "@hello-pangea/dnd";
import type { QuadrantMeta } from "@/components/matrix/quadrant-config";
import { TaskCard } from "@/components/matrix/task-card";
import type { MatrixTaskItem } from "@/lib/schemas/matrix";
import { cn } from "@/lib/utils";

interface QuadrantCardProps {
  meta: QuadrantMeta;
  tasks: MatrixTaskItem[];
  onToggleDone: (taskId: string) => void;
  onEditTitle: (taskId: string, nextTitle: string) => Promise<boolean>;
  onRequestDelete: (task: MatrixTaskItem) => void;
}

export function QuadrantCard({
  meta,
  tasks,
  onToggleDone,
  onEditTitle,
  onRequestDelete,
}: QuadrantCardProps) {
  const IconComponent = meta.icon;

  return (
    <Droppable droppableId={meta.key}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.droppableProps}
          className={cn(
            "flex min-h-[240px] flex-col rounded-[24px] bg-white p-5 shadow-[0_10px_30px_rgba(15,23,42,0.06)] transition sm:p-6",
            snapshot.isDraggingOver && meta.dropActiveClass
          )}
        >
          <div className="mb-4 flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div
                className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                  meta.iconClass
                )}
              >
                <IconComponent className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold tracking-tight text-[#111827]">
                  {meta.label}
                </h2>
                <p className="text-[11px] font-semibold tracking-wider text-[#9ca3af] uppercase">
                  {meta.desc}
                </p>
              </div>
            </div>
            <span
              className={cn(
                "shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold",
                meta.badgeClass
              )}
            >
              {tasks.length} Tasks
            </span>
          </div>

          <div className="flex flex-1 flex-col gap-2.5">
            {tasks.length === 0 ? (
              <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-[#e5e7eb] py-6 text-xs text-[#9ca3af]">
                Seret tugas ke sini atau tambahkan di bawah
              </div>
            ) : (
              tasks.map((task, index) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  index={index}
                  quadrantKey={meta.key}
                  onToggleDone={onToggleDone}
                  onEditTitle={onEditTitle}
                  onRequestDelete={onRequestDelete}
                />
              ))
            )}
            {provided.placeholder}
          </div>
        </div>
      )}
    </Droppable>
  );
}
