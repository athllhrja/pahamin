"use client";

import type { SidebarDocumentItem } from "@/components/layout/app-sidebar";
import { AiRecommendDialog } from "@/components/matrix/ai-recommend-dialog";
import { ArchiveTaskDialog } from "@/components/matrix/archive-task-dialog";
import { DeleteTaskDialog } from "@/components/matrix/delete-task-dialog";
import { EditTaskPopover } from "@/components/matrix/edit-task-popover";
import { ManualTaskForm } from "@/components/matrix/manual-task-form";
import { MatrixReviewDialog } from "@/components/matrix/matrix-review-dialog";
import { PrerequisiteOverrideDialog } from "@/components/matrix/prerequisite-override-dialog";
import type { CourseItem } from "@/lib/schemas/academic";
import type { MatrixTaskItem } from "@/lib/schemas/matrix";
import { useMatrixStore } from "@/lib/stores/matrix-store";

interface MatrixDialogsProps {
  userId: string;
  manualOpen: boolean;
  reviewOpen: boolean;
  recommendOpen: boolean;
  editingTask: MatrixTaskItem | null;
  pendingArchive: MatrixTaskItem | null;
  pendingDelete: MatrixTaskItem | null;
  pendingOverride: { task: MatrixTaskItem; prerequisite: MatrixTaskItem } | null;
  tasks: MatrixTaskItem[];
  courses: CourseItem[];
  documents: SidebarDocumentItem[];
  exams?: Array<{ title: string; date: string; courseName?: string | null }>;
  onManualOpenChange: (open: boolean) => void;
  onReviewOpenChange: (open: boolean) => void;
  onRecommendOpenChange: (open: boolean) => void;
  onClearEditing: () => void;
  onClearArchive: () => void;
  onClearDelete: () => void;
  onClearOverride: () => void;
}

export function MatrixDialogs({
  userId,
  manualOpen,
  reviewOpen,
  recommendOpen,
  editingTask,
  pendingArchive,
  pendingDelete,
  pendingOverride,
  tasks,
  courses,
  documents,
  exams = [],
  onManualOpenChange,
  onReviewOpenChange,
  onRecommendOpenChange,
  onClearEditing,
  onClearArchive,
  onClearDelete,
  onClearOverride,
}: MatrixDialogsProps) {
  return (
    <>
      <ManualTaskForm open={manualOpen} userId={userId} onOpenChange={onManualOpenChange} />
      <MatrixReviewDialog userId={userId} open={reviewOpen} onOpenChange={onReviewOpenChange} />
      <AiRecommendDialog
        open={recommendOpen}
        tasks={tasks}
        exams={exams}
        onOpenChange={onRecommendOpenChange}
        onApplyUpdate={(taskId, payload) => useMatrixStore.getState().updateTaskDetails(taskId, payload)}
      />
      <EditTaskPopover
        key={editingTask?.id ?? "closed"}
        task={editingTask}
        allTasks={tasks}
        courses={courses}
        documents={documents}
        onClose={onClearEditing}
        onSave={(taskId, payload) => useMatrixStore.getState().updateTaskDetails(taskId, payload)}
      />
      <ArchiveTaskDialog
        task={pendingArchive}
        onClose={onClearArchive}
        onConfirm={(id) => void useMatrixStore.getState().setTaskStatus(id, "ARCHIVED")}
      />
      <PrerequisiteOverrideDialog
        pending={pendingOverride}
        onClose={onClearOverride}
        onConfirmOverride={(id) => void useMatrixStore.getState().setTaskStatus(id, "DONE", { confirmOverride: true })}
      />
      <DeleteTaskDialog
        task={pendingDelete}
        onClose={onClearDelete}
        onConfirm={(id) => void useMatrixStore.getState().deleteTask(id)}
      />
    </>
  );
}
