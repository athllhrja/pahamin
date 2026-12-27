"use client";

import { useRef, useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import type { SidebarDocumentItem } from "@/components/layout/app-sidebar";
import { TaskLinksFields } from "@/components/matrix/task-links-fields";
import { DeadlinePicker } from "@/components/tasks/deadline-picker";
import { QuadrantPicker } from "@/components/tasks/quadrant-picker";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useDesktopDialogFocus } from "@/lib/hooks/use-desktop-dialog-focus";
import type { CourseItem } from "@/lib/schemas/academic";
import {
  MAX_TASK_TITLE_LENGTH,
  getNormalizedTaskStatus,
  getTaskQuadrant,
  validateTaskTitle,
  type MatrixTaskItem,
  type QuadrantKey,
  type RecurrenceRule,
  type TaskStatus,
} from "@/lib/schemas/matrix";
import type { UpdateTaskDetailsPayload } from "@/lib/stores/matrix-store";

interface EditTaskPopoverProps {
  task: MatrixTaskItem | null;
  allTasks?: MatrixTaskItem[];
  courses?: CourseItem[];
  documents?: SidebarDocumentItem[];
  onClose: () => void;
  onSave: (taskId: string, payload: UpdateTaskDetailsPayload) => Promise<boolean>;
}

export function EditTaskPopover({
  task,
  allTasks = [],
  courses = [],
  documents = [],
  onClose,
  onSave,
}: EditTaskPopoverProps) {
  const [judul, setJudul] = useState(task?.judul ?? "");
  const [quadrant, setQuadrant] = useState<QuadrantKey>(task ? getTaskQuadrant(task) : "DO");
  const [tenggat, setTenggat] = useState<string | null>(task?.tenggat ?? null);
  const [status, setStatus] = useState<TaskStatus>(task ? getNormalizedTaskStatus(task) : "TODO");
  const [matkulId, setMatkulId] = useState<string | null>(task?.matkulId ?? null);
  const [prasyaratTugasId, setPrasyaratTugasId] = useState<string | null>(task?.prasyaratTugasId ?? null);
  const [estimasiMenit, setEstimasiMenit] = useState<number | null>(task?.estimasiMenit ?? null);
  const [aturanUlang, setAturanUlang] = useState<RecurrenceRule | null>(task?.aturanUlang ?? null);
  const [linkedDocIds, setLinkedDocIds] = useState<string[]>(task?.linkedDocIds ?? []);
  const [isSaving, setIsSaving] = useState(false);
  const titleInputRef = useRef<HTMLInputElement>(null);

  useDesktopDialogFocus(Boolean(task), titleInputRef);

  if (!task) {
    return null;
  }

  const titleCheck = validateTaskTitle(judul);

  const handleToggleDocument = (docId: string) => {
    setLinkedDocIds((prev) =>
      prev.includes(docId) ? prev.filter((id) => id !== docId) : [...prev, docId]
    );
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSaving || !titleCheck.ok) {
      return;
    }
    setIsSaving(true);
    try {
      const ok = await onSave(task.id, {
        judul,
        quadrant,
        tenggat,
        status,
        matkulId,
        prasyaratTugasId,
        estimasiMenit,
        aturanUlang,
        linkedDocIds,
      });
      if (ok) {
        onClose();
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => { if (!open && !isSaving) onClose(); }}>
      <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Tugas</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="edit-task-title" className="text-xs font-semibold text-[#374151] dark:text-foreground">
              Judul tugas
            </label>
            <input
              ref={titleInputRef}
              id="edit-task-title"
              type="text"
              maxLength={MAX_TASK_TITLE_LENGTH}
              value={judul}
              disabled={isSaving}
              onChange={(event) => setJudul(event.target.value)}
              className="w-full rounded-xl border border-[#d1d5db] bg-[#f9fafb] px-3.5 py-2 text-sm text-[#111827] focus:border-[#2563eb] focus:bg-white focus:ring-2 focus:ring-[#2563eb]/25 focus:outline-none dark:border-border dark:bg-muted/50 dark:text-foreground"
            />
            {!titleCheck.ok && <p className="text-xs text-red-600 dark:text-red-400">{titleCheck.message}</p>}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-[#374151] dark:text-foreground">Kuadran</span>
              <QuadrantPicker value={quadrant} onChange={setQuadrant} ariaLabel="Ubah kuadran tugas" />
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-[#374151] dark:text-foreground">Tenggat</span>
              <DeadlinePicker value={tenggat} onChange={setTenggat} ariaLabel="Ubah tenggat tugas" />
            </div>
          </div>

          <TaskLinksFields
            currentTaskId={task.id}
            status={status}
            matkulId={matkulId}
            prasyaratTugasId={prasyaratTugasId}
            estimasiMenit={estimasiMenit}
            aturanUlang={aturanUlang}
            linkedDocIds={linkedDocIds}
            allTasks={allTasks}
            courses={courses}
            documents={documents}
            disabled={isSaving}
            onChangeStatus={setStatus}
            onChangeCourse={setMatkulId}
            onChangePrereq={setPrasyaratTugasId}
            onChangeEstimasi={setEstimasiMenit}
            onChangeRecurrence={setAturanUlang}
            onToggleDocument={handleToggleDocument}
          />

          <DialogFooter>
            <button type="button" disabled={isSaving} onClick={onClose} className="cursor-pointer rounded-xl border border-[#e5e7eb] bg-white px-4 py-2 text-xs font-semibold text-[#4b5563] transition hover:bg-[#f3f4f6] dark:border-border dark:bg-card dark:text-foreground dark:hover:bg-accent">
              Batal
            </button>
            <button type="submit" disabled={!titleCheck.ok || isSaving} className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#2563eb] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:opacity-50">
              {isSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Simpan</span>
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
