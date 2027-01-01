"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { DragDropContext, type DropResult } from "@hello-pangea/dnd";
import { AppHeader } from "@/components/layout/app-header";
import { AppSidebar, type SidebarDocumentItem } from "@/components/layout/app-sidebar";
import { MatrixDialogs } from "@/components/matrix/matrix-dialogs";
import { MatrixComposer } from "@/components/matrix/matrix-composer";
import { MatrixToolbar } from "@/components/matrix/matrix-toolbar";
import { QuadrantCard } from "@/components/matrix/quadrant-card";
import {
  QUADRANT_CONFIG,
  buildBlockedByTitleMap,
  groupMatrixTasksByQuadrant,
} from "@/components/matrix/quadrant-config";
import { useMatrixRealtime } from "@/lib/hooks/use-matrix-realtime";
import { useWorkspaceSidebarActions } from "@/lib/hooks/use-workspace-sidebar-actions";
import type { CourseItem, SemesterItem } from "@/lib/schemas/academic";
import {
  getNormalizedTaskStatus,
  hasUnmetPrerequisite,
  type MatrixTaskItem,
  type QuadrantKey,
  type TaskStatus,
} from "@/lib/schemas/matrix";
import { useAcademicStore } from "@/lib/stores/academic-store";
import { useMatrixStore } from "@/lib/stores/matrix-store";

export type { MatrixTaskItem, QuadrantKey };

interface MatrixViewProps {
  userId: string;
  userEmail: string;
  displayName: string;
  initialTasks: MatrixTaskItem[];
  initialDocuments?: SidebarDocumentItem[];
  initialSemesters?: SemesterItem[];
  initialCourses?: CourseItem[];
  initialExams?: Array<{ title: string; date: string; courseName?: string | null }>;
}

export function MatrixView({
  userId,
  userEmail,
  displayName,
  initialTasks,
  initialDocuments = [],
  initialSemesters = [],
  initialCourses = [],
  initialExams = [],
}: MatrixViewProps) {
  const sidebarActions = useWorkspaceSidebarActions(initialDocuments);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [recommendOpen, setRecommendOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<MatrixTaskItem | null>(null);
  const [pendingArchive, setPendingArchive] = useState<MatrixTaskItem | null>(null);
  const [pendingOverride, setPendingOverride] = useState<{ task: MatrixTaskItem; prerequisite: MatrixTaskItem } | null>(null);
  const [editingTask, setEditingTask] = useState<MatrixTaskItem | null>(null);

  const tasks = useMatrixStore((state) => state.tasks);
  const searchQuery = useMatrixStore((state) => state.searchQuery);
  const statusFilter = useMatrixStore((state) => state.statusFilter);
  const courseFilter = useMatrixStore((state) => state.courseFilter);
  const recentTaskIds = useMatrixStore((state) => state.recentTaskIds);
  const pendingTaskIds = useMatrixStore((state) => state.pendingTaskIds);
  const hydrate = useMatrixStore((state) => state.hydrate);
  const clearRecentTaskIds = useMatrixStore((state) => state.clearRecentTaskIds);
  const setSearchQuery = useMatrixStore((state) => state.setSearchQuery);
  const setStatusFilter = useMatrixStore((state) => state.setStatusFilter);
  const setCourseFilter = useMatrixStore((state) => state.setCourseFilter);
  const hydrateAcademic = useAcademicStore((state) => state.hydrate);
  const courses = useAcademicStore((state) => state.courses);

  useEffect(() => {
    hydrate(initialTasks);
    hydrateAcademic(initialSemesters, initialCourses);
  }, [hydrate, initialTasks, hydrateAcademic, initialSemesters, initialCourses]);

  useEffect(() => {
    if (recentTaskIds.length === 0) return;
    const timer = setTimeout(() => clearRecentTaskIds(), 2000);
    return () => clearTimeout(timer);
  }, [recentTaskIds, clearRecentTaskIds]);

  useMatrixRealtime(userId);

  const courseMap = useMemo(() => new Map(courses.map((c) => [c.id, c])), [courses]);
  const blockedByTitleMap = useMemo(() => buildBlockedByTitleMap(tasks), [tasks]);
  const tasksByQuadrant = useMemo(
    () => groupMatrixTasksByQuadrant(tasks, searchQuery, statusFilter, courseFilter),
    [tasks, searchQuery, statusFilter, courseFilter]
  );
  const completedCount = useMemo(
    () => tasks.filter((t) => t.selesai && getNormalizedTaskStatus(t) !== "ARCHIVED").length,
    [tasks]
  );
  const activeBoardTotal = useMemo(
    () => tasks.filter((t) => getNormalizedTaskStatus(t) !== "ARCHIVED").length,
    [tasks]
  );

  const guardPrerequisite = useCallback((id: string): boolean => {
    const all = useMatrixStore.getState().tasks;
    const target = all.find((t) => t.id === id);
    const check = hasUnmetPrerequisite(all, id);
    if (target && !target.selesai && check.blocked && check.prerequisite) {
      setPendingOverride({ task: target, prerequisite: check.prerequisite });
      return true;
    }
    return false;
  }, []);

  const handleDragEnd = useCallback((result: DropResult) => {
    if (!result.destination) return;
    const { draggableId, source, destination } = result;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;
    void useMatrixStore.getState().reorderTasks(draggableId, destination.droppableId as QuadrantKey, destination.index);
  }, []);

  const handleToggleDone = useCallback((id: string) => {
    if (!guardPrerequisite(id)) void useMatrixStore.getState().toggleTaskDone(id);
  }, [guardPrerequisite]);

  const handleSetStatus = useCallback((id: string, nextStatus: TaskStatus) => {
    if (nextStatus === "DONE" && guardPrerequisite(id)) return;
    void useMatrixStore.getState().setTaskStatus(id, nextStatus);
  }, [guardPrerequisite]);

  const handleEscalateDo = useCallback((id: string) => void useMatrixStore.getState().escalateTaskToDo(id), []);
  const handleRequestArchive = useCallback((task: MatrixTaskItem) => {
    const status = getNormalizedTaskStatus(task);
    if (status === "TODO" || status === "IN_PROGRESS") {
      setPendingArchive(task);
      return;
    }
    void useMatrixStore.getState().setTaskStatus(task.id, "ARCHIVED");
  }, []);

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-[#f8fafc] dark:bg-background">
      <a href="#matrix-main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[#2563eb] focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-white focus:outline-none">
        Lewati ke matriks tugas
      </a>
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
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <AppHeader userEmail={userEmail} displayName={displayName} showBrand={isCollapsed} onOpenMobileMenu={() => setMobileOpen(true)} />
        <main id="matrix-main-content" className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <h1 className="sr-only">Matriks Tugas Eisenhower</h1>
          <MatrixToolbar
            searchQuery={searchQuery} statusFilter={statusFilter} completedCount={completedCount}
            totalCount={activeBoardTotal} courseFilter={courseFilter} courses={courses}
            onChangeSearch={setSearchQuery} onChangeFilter={setStatusFilter}
            onChangeCourseFilter={setCourseFilter} onOpenRecommend={() => setRecommendOpen(true)}
          />
          <DragDropContext onDragEnd={handleDragEnd}>
            <div className="matrix-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain touch-pan-y md:flex md:flex-col">
              <div className="grid grid-cols-1 gap-3 px-4 py-2.5 sm:px-6 md:min-h-0 md:flex-1 md:grid-cols-2 md:grid-rows-[minmax(220px,1fr)_minmax(220px,1fr)] md:gap-4 md:py-3">
                {QUADRANT_CONFIG.map((meta) => (
                  <QuadrantCard
                    key={meta.key} meta={meta} tasks={tasksByQuadrant[meta.key]}
                    highlightedIds={recentTaskIds} pendingTaskIds={pendingTaskIds} courseMap={courseMap} blockedByTitleMap={blockedByTitleMap}
                    onToggleDone={handleToggleDone} onSetStatus={handleSetStatus}
                    onEscalateDo={handleEscalateDo} onRequestArchive={handleRequestArchive}
                    onRequestEdit={setEditingTask} onRequestDelete={setPendingDelete}
                  />
                ))}
              </div>
            </div>
          </DragDropContext>
          <MatrixComposer onOpenManual={() => setManualOpen(true)} onReviewOpen={() => setReviewOpen(true)} />
        </main>
      </div>
      <MatrixDialogs
        userId={userId} manualOpen={manualOpen} reviewOpen={reviewOpen} recommendOpen={recommendOpen}
        editingTask={editingTask} pendingArchive={pendingArchive} pendingDelete={pendingDelete}
        pendingOverride={pendingOverride} tasks={tasks} courses={courses}
        documents={sidebarActions.sidebarDocuments} exams={initialExams}
        onManualOpenChange={setManualOpen} onReviewOpenChange={setReviewOpen}
        onRecommendOpenChange={setRecommendOpen} onClearEditing={() => setEditingTask(null)}
        onClearArchive={() => setPendingArchive(null)} onClearDelete={() => setPendingDelete(null)}
        onClearOverride={() => setPendingOverride(null)}
      />
    </div>
  );
}
