"use client";

import { Droppable } from "@hello-pangea/dnd";
import type { QuadrantMeta } from "@/components/matrix/quadrant-config";
import { TaskCard } from "@/components/matrix/task-card";
import type { CourseItem } from "@/lib/schemas/academic";
import type { MatrixTaskItem, TaskStatus } from "@/lib/schemas/matrix";
import { cn } from "@/lib/utils";

interface QuadrantCardProps {
  meta: QuadrantMeta;
  tasks: MatrixTaskItem[];
  highlightedIds?: string[];
  pendingTaskIds?: string[];
  courseMap?: Map<string, CourseItem>;
  blockedByTitleMap?: Map<string, string>;
  onToggleDone: (taskId: string) => void;
  onSetStatus?: (taskId: string, nextStatus: TaskStatus) => void;
  onEscalateDo?: (taskId: string) => void;
  onRequestArchive?: (task: MatrixTaskItem) => void;
  onRequestEdit: (task: MatrixTaskItem) => void;
  onRequestDelete: (task: MatrixTaskItem) => void;
}

export function QuadrantCard({
  meta,
  tasks,
  highlightedIds = [],
  pendingTaskIds = [],
  courseMap,
  blockedByTitleMap,
  onToggleDone,
  onSetStatus,
  onEscalateDo,
  onRequestArchive,
  onRequestEdit,
  onRequestDelete,
}: QuadrantCardProps) {
  const IconComponent = meta.icon;

  return (
    <div className="ui-enter relative flex h-full min-h-0 max-h-[320px] flex-col overflow-hidden rounded-[24px] border border-[#e5e7eb]/70 bg-white shadow-[0_10px_30px_rgba(15,23,42,0.06)] transition-shadow duration-300 hover:shadow-[0_14px_34px_rgba(15,23,42,0.08)] sm:max-h-[360px] md:max-h-none dark:border-border dark:bg-card">
      <div className="flex shrink-0 items-start justify-between gap-3 px-4 pt-4 pb-2.5 sm:px-5 sm:pt-5 sm:pb-3">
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
            <h2 className="text-lg font-bold tracking-tight text-[#111827] dark:text-foreground">
              {meta.label}
            </h2>
            <p className="text-[11px] font-semibold tracking-wider text-[#9ca3af] uppercase dark:text-muted-foreground">
              {meta.desc}
            </p>
          </div>
        </div>
        <span
          className={cn(
            "shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold tabular-nums",
            meta.badgeClass
          )}
        >
          {tasks.length} Tasks
        </span>
      </div>

      <Droppable droppableId={meta.key}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={cn(
              "matrix-scroll flex min-h-0 flex-1 flex-col gap-2 overscroll-contain px-4 pt-1 pb-6 transition-[background-color,box-shadow] duration-200 ease-out sm:gap-2.5 sm:px-5",
              tasks.length > 0 ? "touch-pan-y overflow-y-auto" : "overflow-hidden",
              snapshot.isDraggingOver && meta.dropActiveClass
            )}
          >
            {tasks.length === 0 ? (
              <div className="flex min-h-[88px] flex-1 items-center justify-center rounded-xl border border-dashed border-[#e5e7eb] px-3 py-4 text-center text-xs text-[#9ca3af] dark:border-border dark:text-muted-foreground">
                Seret tugas ke sini atau tambahkan di bawah
              </div>
            ) : (
              tasks.map((task, index) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  index={index}
                  quadrantKey={meta.key}
                  isHighlighted={highlightedIds.includes(task.id)}
                  isUpdating={pendingTaskIds.includes(task.id)}
                  course={task.matkulId ? courseMap?.get(task.matkulId) ?? null : null}
                  blockedByTitle={blockedByTitleMap?.get(task.id) ?? null}
                  onToggleDone={onToggleDone}
                  onSetStatus={onSetStatus}
                  onEscalateDo={onEscalateDo}
                  onRequestArchive={onRequestArchive}
                  onRequestEdit={onRequestEdit}
                  onRequestDelete={onRequestDelete}
                />
              ))
            )}
            {provided.placeholder}
          </div>
        )}
      </Droppable>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-white to-transparent dark:from-card"
      />
    </div>
  );
}
