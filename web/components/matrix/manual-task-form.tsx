"use client";

import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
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
  validateTaskTitle,
  type QuadrantKey,
} from "@/lib/schemas/matrix";
import { useMatrixStore } from "@/lib/stores/matrix-store";

interface ManualTaskFormProps {
  open: boolean;
  userId: string;
  onOpenChange: (open: boolean) => void;
}

export async function submitManualMatrixTask(
  userId: string,
  payload: { judul: string; quadrant: QuadrantKey; deadline: string | null }
): Promise<boolean> {
  const validated = validateTaskTitle(payload.judul);
  if (!validated.ok) {
    toast.error(validated.message);
    return false;
  }

  const beforeIds = new Set(useMatrixStore.getState().tasks.map((t) => t.id));
  const ok = await useMatrixStore.getState().addTask(userId, {
    judul: validated.judul,
    quadrant: payload.quadrant,
    deadline: payload.deadline ?? "",
  });

  if (!ok) {
    return false;
  }

  const addedIds = useMatrixStore
    .getState()
    .tasks.filter((t) => !beforeIds.has(t.id))
    .map((t) => t.id);
  if (addedIds.length > 0) {
    useMatrixStore.setState({ recentTaskIds: addedIds });
  }
  toast.success("Tugas ditambahkan");
  return true;
}

export function ManualTaskForm({
  open,
  userId,
  onOpenChange,
}: ManualTaskFormProps) {
  const [judul, setJudul] = useState("");
  const [quadrant, setQuadrant] = useState<QuadrantKey>("DO");
  const [deadline, setDeadline] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const titleCheck = validateTaskTitle(judul);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched(true);
    if (isSaving || !titleCheck.ok) {
      return;
    }

    setIsSaving(true);
    try {
      const ok = await submitManualMatrixTask(userId, {
        judul,
        quadrant,
        deadline,
      });
      if (ok) {
        setJudul("");
        setDeadline(null);
        setTouched(false);
        onOpenChange(false);
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!isSaving) {
          onOpenChange(nextOpen);
        }
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Tambah Tugas Manual</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="manual-task-title"
              className="text-xs font-semibold text-[#374151]"
            >
              Judul tugas
            </label>
            <input
              id="manual-task-title"
              type="text"
              autoFocus
              maxLength={MAX_TASK_TITLE_LENGTH}
              value={judul}
              disabled={isSaving}
              placeholder="Mis. Finalize Chemistry Lab Report"
              onChange={(event) => setJudul(event.target.value)}
              onBlur={() => setTouched(true)}
              className="w-full rounded-xl border border-[#d1d5db] bg-[#f9fafb] px-3.5 py-2.5 text-sm text-[#111827] outline-none focus:border-[#2563eb] focus:bg-white"
            />
            {touched && !titleCheck.ok && (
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
                disabled={isSaving}
                onChange={setQuadrant}
                ariaLabel="Pilih kuadran tugas manual"
              />
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-[#374151]">
                Tenggat
              </span>
              <DeadlinePicker
                value={deadline}
                disabled={isSaving}
                onChange={setDeadline}
                ariaLabel="Pilih tenggat tugas manual"
              />
            </div>
          </div>

          <DialogFooter>
            <button
              type="button"
              disabled={isSaving}
              onClick={() => onOpenChange(false)}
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
              <span>Tambah</span>
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
