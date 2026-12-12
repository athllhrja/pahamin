"use client";

import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { DeadlinePicker } from "@/components/tasks/deadline-picker";
import { QuadrantPicker } from "@/components/tasks/quadrant-picker";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  MAX_TASK_TITLE_LENGTH,
  getTaskQuadrant,
  validateTaskTitle,
  type MatrixTaskItem,
  type QuadrantKey,
} from "@/lib/schemas/matrix";
import type { UpdateTaskDetailsPayload } from "@/lib/stores/matrix-store";

interface EditTaskPopoverProps {
  task: MatrixTaskItem | null;
  onClose: () => void;
  onSave: (
    taskId: string,
    payload: UpdateTaskDetailsPayload
  ) => Promise<boolean>;
}

export function EditTaskPopover({
  task,
  onClose,
  onSave,
}: EditTaskPopoverProps) {
  const [judul, setJudul] = useState(task?.judul ?? "");
  const [quadrant, setQuadrant] = useState<QuadrantKey>(
    task ? getTaskQuadrant(task) : "DO"
  );
  const [tenggat, setTenggat] = useState<string | null>(task?.tenggat ?? null);
  const [isSaving, setIsSaving] = useState(false);

  if (!task) {
    return null;
  }

  const titleCheck = validateTaskTitle(judul);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSaving || !titleCheck.ok) {
      return;
    }
    setIsSaving(true);
    try {
      const ok = await onSave(task.id, { judul, quadrant, tenggat });
      if (ok) {
        onClose();
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !isSaving) {
          onClose();
        }
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Tugas</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="edit-task-title"
              className="text-xs font-semibold text-[#374151]"
            >
              Judul tugas
            </label>
            <input
              id="edit-task-title"
              type="text"
              autoFocus
              maxLength={MAX_TASK_TITLE_LENGTH}
              value={judul}
              disabled={isSaving}
              onChange={(event) => setJudul(event.target.value)}
              className="w-full rounded-xl border border-[#d1d5db] bg-[#f9fafb] px-3.5 py-2.5 text-sm text-[#111827] outline-none focus:border-[#2563eb] focus:bg-white"
            />
            {!titleCheck.ok && (
              <p className="text-xs text-red-600">{titleCheck.message}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-[#374151]">
                Kuadran
              </span>
              <QuadrantPicker
                value={quadrant}
                onChange={setQuadrant}
                ariaLabel="Ubah kuadran tugas"
              />
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-[#374151]">
                Tenggat
              </span>
              <DeadlinePicker
                value={tenggat}
                onChange={setTenggat}
                ariaLabel="Ubah tenggat tugas"
              />
            </div>
          </div>

          <DialogFooter>
            <button
              type="button"
              disabled={isSaving}
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-[#e5e7eb] bg-white px-4 py-2 text-xs font-semibold text-[#4b5563] transition hover:bg-[#f3f4f6]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={!titleCheck.ok || isSaving}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#2563eb] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Simpan</span>
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
