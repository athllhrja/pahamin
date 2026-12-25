"use client";

import { useEffect, useState } from "react";
import { DragDropContext, type DropResult } from "@hello-pangea/dnd";
import { AppHeader } from "@/components/layout/app-header";
import {
  AppSidebar,
  type SidebarDocumentItem,
} from "@/components/layout/app-sidebar";
import { DeleteTaskDialog } from "@/components/matrix/delete-task-dialog";
import { EditTaskPopover } from "@/components/matrix/edit-task-popover";
import { ManualTaskForm } from "@/components/matrix/manual-task-form";
import { MatrixComposer } from "@/components/matrix/matrix-composer";
import { MatrixReviewDialog } from "@/components/matrix/matrix-review-dialog";
import { MatrixToolbar } from "@/components/matrix/matrix-toolbar";
import { QuadrantCard } from "@/components/matrix/quadrant-card";
import { QUADRANT_CONFIG } from "@/components/matrix/quadrant-config";
import { useMatrixRealtime } from "@/lib/hooks/use-matrix-realtime";
import { useWorkspaceSidebarActions } from "@/lib/hooks/use-workspace-sidebar-actions";
import {
  getTaskQuadrant,
  type MatrixTaskItem,
  type QuadrantKey,
} from "@/lib/schemas/matrix";
import { useMatrixStore } from "@/lib/stores/matrix-store";
import { useTaskDraftStore } from "@/lib/stores/task-draft-store";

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
  const sidebarActions = useWorkspaceSidebarActions(initialDocuments);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<MatrixTaskItem | null>(null);
  const [editingTask, setEditingTask] = useState<MatrixTaskItem | null>(null);

  const store = useMatrixStore();
  const { hydrate, recentTaskIds, clearRecentTaskIds } = store;
  const isParsing = useTaskDraftStore((s) => s.status === "parsing");
  const parseTextToDrafts = useTaskDraftStore((s) => s.parseTextToDrafts);
  const cancelParsing = useTaskDraftStore((s) => s.cancelParsing);

  useEffect(() => {
    hydrate(initialTasks);
  }, [hydrate, initialTasks]);

  useEffect(() => {
    if (recentTaskIds.length === 0) return;
    const timer = setTimeout(() => clearRecentTaskIds(), 2000);
    return () => clearTimeout(timer);
  }, [recentTaskIds, clearRecentTaskIds]);

  useMatrixRealtime(userId);

  const normalizedQuery = store.searchQuery.trim().toLowerCase();
  const filteredTasks = store.tasks.filter((task) => {
    if (store.statusFilter === "active" && task.selesai) return false;
    if (store.statusFilter === "completed" && !task.selesai) return false;
    if (normalizedQuery && !task.judul.toLowerCase().includes(normalizedQuery)) {
      return false;
    }
    return true;
  });
  const completedCount = store.tasks.filter((task) => task.selesai).length;

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    const { draggableId, source, destination } = result;
    if (
      source.droppableId === destination.droppableId &&
      source.index === destination.index
    ) {
      return;
    }
    void store.reorderTasks(
      draggableId,
      destination.droppableId as QuadrantKey,
      destination.index
    );
  };

  const handleParseSubmit = async () => {
    const ok = await parseTextToDrafts(store.inputText);
    if (ok) {
      store.setInputText("");
      setReviewOpen(true);
    }
  };

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-[#f8fafc] dark:bg-background">
      <AppSidebar
        isCollapsed={isCollapsed}
        onToggle={() => setIsCollapsed((prev) => !prev)}
        documents={sidebarActions.sidebarDocuments}
        activeDocId={null}
        onSelectDoc={sidebarActions.openDocument}
        onNewSession={sidebarActions.openNewSession}
        onOpenRuangPaham={sidebarActions.openRuangPaham}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto md:overflow-hidden">
        <AppHeader
          userEmail={userEmail}
          displayName={displayName}
          showBrand={isCollapsed}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />

        <MatrixToolbar
          searchQuery={store.searchQuery}
          statusFilter={store.statusFilter}
          completedCount={completedCount}
          totalCount={store.tasks.length}
          onChangeSearch={store.setSearchQuery}
          onChangeFilter={store.setStatusFilter}
        />

        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 px-4 py-3 sm:px-6 md:grid-cols-2 md:grid-rows-[minmax(0,1fr)_minmax(0,1fr)] md:overflow-hidden">
            {QUADRANT_CONFIG.map((meta) => {
              const quadrantTasks = filteredTasks
                .filter((task) => getTaskQuadrant(task) === meta.key)
                .sort((a, b) => a.posisi - b.posisi);
              return (
                <QuadrantCard
                  key={meta.key}
                  meta={meta}
                  tasks={quadrantTasks}
                  highlightedIds={store.recentTaskIds}
                  onToggleDone={(id) => void store.toggleTaskDone(id)}
                  onRequestEdit={setEditingTask}
                  onRequestDelete={setPendingDelete}
                />
              );
            })}
          </div>
        </DragDropContext>

        <MatrixComposer
          inputText={store.inputText}
          isParsing={isParsing}
          isRecording={store.isRecording}
          onChangeText={store.setInputText}
          onSetRecording={store.setIsRecording}
          onOpenManual={() => setManualOpen(true)}
          onSubmit={() => void handleParseSubmit()}
          onCancel={cancelParsing}
        />
      </div>

      <ManualTaskForm
        open={manualOpen}
        userId={userId}
        onOpenChange={setManualOpen}
      />

      <MatrixReviewDialog
        userId={userId}
        open={reviewOpen}
        onOpenChange={setReviewOpen}
      />

      <EditTaskPopover
        key={editingTask?.id ?? "closed"}
        task={editingTask}
        onClose={() => setEditingTask(null)}
        onSave={store.updateTaskDetails}
      />

      <DeleteTaskDialog
        task={pendingDelete}
        onClose={() => setPendingDelete(null)}
        onConfirm={(id) => void store.deleteTask(id)}
      />
    </div>
  );
}
