"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { DragDropContext, type DropResult } from "@hello-pangea/dnd";
import { AppHeader } from "@/components/layout/app-header";
import {
  AppSidebar,
  type SidebarDocumentItem,
} from "@/components/layout/app-sidebar";
import { QuadrantCard } from "@/components/matrix/quadrant-card";
import { TaskComposerBar } from "@/components/matrix/task-composer-bar";
import {
  DeleteTaskDialog,
  EditTaskDialog,
} from "@/components/matrix/task-dialogs";
import { getTaskQuadrant, QUADRANT_CONFIG } from "@/lib/matrix/quadrants";
import {
  deleteRemoteTask,
  insertRemoteTask,
  updateRemoteTaskDetails,
  updateRemoteTaskDone,
  updateRemoteTaskPlacement,
} from "@/lib/matrix/task-mutations";
import type { TaskFormInput } from "@/lib/schemas/matrix";
import { useMatrixStore } from "@/stores/use-matrix-store";
import type { MatrixTaskItem, QuadrantKey } from "@/types/domain";

export type { MatrixTaskItem, QuadrantKey };

interface MatrixViewProps {
  userId: string;
  userEmail: string;
  displayName: string;
  initialTasks: MatrixTaskItem[];
  initialDocuments?: SidebarDocumentItem[];
}

export function MatrixView({
  userId,
  userEmail,
  displayName,
  initialTasks,
  initialDocuments = [],
}: MatrixViewProps) {
  const router = useRouter();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [editingTask, setEditingTask] = useState<MatrixTaskItem | null>(null);
  const [deletingTask, setDeletingTask] = useState<MatrixTaskItem | null>(null);

  const tasks = useMatrixStore((state) => state.tasks);
  const setTasks = useMatrixStore((state) => state.setTasks);
  const addTaskOptimistic = useMatrixStore((state) => state.addTaskOptimistic);
  const toggleTaskDoneOptimistic = useMatrixStore((state) => state.toggleTaskDoneOptimistic);
  const moveTaskOptimistic = useMatrixStore((state) => state.moveTaskOptimistic);
  const updateTaskOptimistic = useMatrixStore((state) => state.updateTaskOptimistic);
  const deleteTaskOptimistic = useMatrixStore((state) => state.deleteTaskOptimistic);

  useEffect(() => {
    setTasks(initialTasks);
  }, [initialTasks, setTasks]);

  const handleAddTask = async (values: TaskFormInput) => {
    const newTask: MatrixTaskItem = {
      id: crypto.randomUUID(),
      judul: values.judul,
      mendesak: values.mendesak,
      penting: values.penting,
      selesai: false,
      posisi: 0,
    };
    await addTaskOptimistic(newTask, () => insertRemoteTask(userId, newTask));
  };

  const handleMoveQuadrant = async (
    taskId: string,
    targetKey: QuadrantKey,
    targetIndex?: number
  ) => {
    await moveTaskOptimistic(taskId, targetKey, targetIndex, (moved, updates) =>
      updateRemoteTaskPlacement(userId, taskId, moved, updates)
    );
  };

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    if (
      result.destination.droppableId === result.source.droppableId &&
      result.destination.index === result.source.index
    ) {
      return;
    }
    void handleMoveQuadrant(
      result.draggableId,
      result.destination.droppableId as QuadrantKey,
      result.destination.index
    );
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#f8fafc] dark:bg-background">
      <AppSidebar
        isCollapsed={isCollapsed}
        onToggle={() => setIsCollapsed((prev) => !prev)}
        documents={initialDocuments}
        activeDocId={null}
        onSelectDoc={() => router.push("/ruang-paham")}
        onNewSession={() => router.push("/ruang-paham")}
      />
      <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
        <AppHeader userEmail={userEmail} displayName={displayName} />
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="grid flex-1 grid-cols-1 gap-4 overflow-y-auto p-4 pb-40 sm:p-6 sm:pb-36 md:grid-cols-2">
            {QUADRANT_CONFIG.map((quad) => (
              <QuadrantCard
                key={quad.key}
                quad={quad}
                tasks={tasks.filter((task) => getTaskQuadrant(task) === quad.key)}
                onToggleDone={(id) =>
                  void toggleTaskDoneOptimistic(id, (nextDone) =>
                    updateRemoteTaskDone(userId, id, nextDone)
                  )
                }
                onMoveQuadrant={(id, key) => void handleMoveQuadrant(id, key)}
                onEditTask={setEditingTask}
                onDeleteTask={setDeletingTask}
              />
            ))}
          </div>
        </DragDropContext>
        <TaskComposerBar onAddTask={handleAddTask} />
        <EditTaskDialog
          task={editingTask}
          onClose={() => setEditingTask(null)}
          onSave={(id, values) =>
            updateTaskOptimistic(id, values, () =>
              updateRemoteTaskDetails(userId, id, values)
            )
          }
        />
        <DeleteTaskDialog
          task={deletingTask}
          onClose={() => setDeletingTask(null)}
          onConfirm={(id) =>
            deleteTaskOptimistic(id, () => deleteRemoteTask(userId, id))
          }
        />
      </div>
    </div>
  );
}
