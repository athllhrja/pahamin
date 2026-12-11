"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { DragDropContext, type DropResult } from "@hello-pangea/dnd";
import { AppHeader } from "@/components/layout/app-header";
import {
  AppSidebar,
  type SidebarDocumentItem,
} from "@/components/layout/app-sidebar";
import { DeleteTaskDialog } from "@/components/matrix/delete-task-dialog";
import { MatrixComposer } from "@/components/matrix/matrix-composer";
import { MatrixToolbar } from "@/components/matrix/matrix-toolbar";
import { QuadrantCard } from "@/components/matrix/quadrant-card";
import { QUADRANT_CONFIG } from "@/components/matrix/quadrant-config";
import { useMatrixRealtime } from "@/lib/hooks/use-matrix-realtime";
import {
  getTaskQuadrant,
  type MatrixTaskItem,
  type QuadrantKey,
} from "@/lib/schemas/matrix";
import { useMatrixStore } from "@/lib/stores/matrix-store";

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
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<MatrixTaskItem | null>(
    null
  );

  const tasks = useMatrixStore((state) => state.tasks);
  const inputText = useMatrixStore((state) => state.inputText);
  const selectedQuadrant = useMatrixStore((state) => state.selectedQuadrant);
  const selectedDeadline = useMatrixStore((state) => state.selectedDeadline);
  const searchQuery = useMatrixStore((state) => state.searchQuery);
  const statusFilter = useMatrixStore((state) => state.statusFilter);
  const isRecording = useMatrixStore((state) => state.isRecording);
  const hydrate = useMatrixStore((state) => state.hydrate);
  const setInputText = useMatrixStore((state) => state.setInputText);
  const setSelectedQuadrant = useMatrixStore(
    (state) => state.setSelectedQuadrant
  );
  const setSelectedDeadline = useMatrixStore(
    (state) => state.setSelectedDeadline
  );
  const setSearchQuery = useMatrixStore((state) => state.setSearchQuery);
  const setStatusFilter = useMatrixStore((state) => state.setStatusFilter);
  const setIsRecording = useMatrixStore((state) => state.setIsRecording);
  const addTask = useMatrixStore((state) => state.addTask);
  const toggleTaskDone = useMatrixStore((state) => state.toggleTaskDone);
  const editTaskTitle = useMatrixStore((state) => state.editTaskTitle);
  const deleteTask = useMatrixStore((state) => state.deleteTask);
  const reorderTasks = useMatrixStore((state) => state.reorderTasks);

  useEffect(() => {
    hydrate(initialTasks);
  }, [hydrate, initialTasks]);

  useMatrixRealtime(userId);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredTasks = tasks.filter((task) => {
    if (statusFilter === "active" && task.selesai) return false;
    if (statusFilter === "completed" && !task.selesai) return false;
    if (normalizedQuery && !task.judul.toLowerCase().includes(normalizedQuery)) {
      return false;
    }
    return true;
  });
  const completedCount = tasks.filter((task) => task.selesai).length;

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    const { draggableId, source, destination } = result;
    if (
      source.droppableId === destination.droppableId &&
      source.index === destination.index
    ) {
      return;
    }
    void reorderTasks(
      draggableId,
      destination.droppableId as QuadrantKey,
      destination.index
    );
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#f8fafc]">
      <AppSidebar
        isCollapsed={isCollapsed}
        onToggle={() => setIsCollapsed((prev) => !prev)}
        documents={initialDocuments}
        activeDocId={null}
        onSelectDoc={() => router.push("/ruang-paham")}
        onNewSession={() => router.push("/ruang-paham")}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex flex-1 flex-col overflow-hidden">
        <AppHeader
          userEmail={userEmail}
          displayName={displayName}
          showBrand={isCollapsed}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />

        <MatrixToolbar
          searchQuery={searchQuery}
          statusFilter={statusFilter}
          completedCount={completedCount}
          totalCount={tasks.length}
          onChangeSearch={setSearchQuery}
          onChangeFilter={setStatusFilter}
        />

        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="grid flex-1 grid-cols-1 gap-5 overflow-y-auto px-4 py-4 sm:px-6 md:grid-cols-2">
            {QUADRANT_CONFIG.map((meta) => {
              const quadrantTasks = filteredTasks
                .filter((task) => getTaskQuadrant(task) === meta.key)
                .sort((a, b) => a.posisi - b.posisi);
              return (
                <QuadrantCard
                  key={meta.key}
                  meta={meta}
                  tasks={quadrantTasks}
                  onToggleDone={(id) => void toggleTaskDone(id)}
                  onEditTitle={editTaskTitle}
                  onRequestDelete={setPendingDelete}
                />
              );
            })}
          </div>
        </DragDropContext>

        <MatrixComposer
          inputText={inputText}
          selectedQuadrant={selectedQuadrant}
          selectedDeadline={selectedDeadline}
          isRecording={isRecording}
          onChangeText={setInputText}
          onChangeQuadrant={setSelectedQuadrant}
          onChangeDeadline={setSelectedDeadline}
          onSetRecording={setIsRecording}
          onSubmit={() => void addTask(userId)}
        />
      </div>

      <DeleteTaskDialog
        task={pendingDelete}
        onClose={() => setPendingDelete(null)}
        onConfirm={(id) => void deleteTask(id)}
      />
    </div>
  );
}
