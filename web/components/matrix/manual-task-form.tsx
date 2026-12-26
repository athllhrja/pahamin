"use client";

import { useRef, useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { DeadlinePicker } from "@/components/tasks/deadline-picker";
import { PastDeadlineConfirmDialog } from "@/components/tasks/past-deadline-confirm-dialog";
import { QuadrantPicker } from "@/components/tasks/quadrant-picker";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useDesktopDialogFocus } from "@/lib/hooks/use-desktop-dialog-focus";
import {
  MAX_TASK_TITLE_LENGTH,
  validateTaskTitle,
  type QuadrantKey,
} from "@/lib/schemas/matrix";
import { useMatrixStore } from "@/lib/stores/matrix-store";
import { isPastDeadlineDate } from "@/lib/utils/classify-task";

interface ManualTaskFormProps {
  open: boolean;
  userId: string;
  onOpenChange: (open: boolean) => void;
}

export async function submitManualMatrixTask(
  userId: string,
  payload: {
    judul: string;
    quadrant: QuadrantKey;
    deadline: string | null;
    confirmPastDeadline?: boolean;
  }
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
    confirmPastDeadline: payload.confirmPastDeadline,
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
  const [pastConfirmOpen, setPastConfirmOpen] = useState(false);
  const titleInputRef = useRef<HTMLInputElement>(null);

  useDesktopDialogFocus(open, titleInputRef);

  const titleCheck = validateTaskTitle(judul);

  const saveTask = async (confirmPastDeadline: boolean) => {
    setIsSaving(true);
    try {
      const ok = await submitManualMatrixTask(userId, { judul, quadrant, deadline, confirmPastDeadline });
      if (ok) {
        setJudul("");
        setDeadline(null);
        setTouched(false);
        setPastConfirmOpen(false);
        onOpenChange(false);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched(true);
    if (isSaving || !titleCheck.ok) return;
    if (isPastDeadlineDate(deadline)) {
      setPastConfirmOpen(true);
      return;
    }
    await saveTask(false);
  };

  return (
    <>
      <Dialog open={open} onOpenChange={(nextOpen) => { if (!isSaving) onOpenChange(nextOpen); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Tambah Tugas Manual</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="manual-task-title" className="text-xs font-semibold text-[#374151] dark:text-foreground">Judul tugas</label>
              <input
                ref={titleInputRef}
                id="manual-task-title"
                type="text"
                maxLength={MAX_TASK_TITLE_LENGTH}
                value={judul}
                disabled={isSaving}
                placeholder="Mis. Finalize Chemistry Lab Report"
                onChange={(event) => setJudul(event.target.value)}
                onBlur={() => setTouched(true)}
                className="w-full rounded-xl border border-[#d1d5db] bg-[#f9fafb] px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#9ca3af] focus:border-[#2563eb] focus:bg-white focus:ring-2 focus:ring-[#2563eb]/25 focus:outline-none dark:border-border dark:bg-muted/50 dark:text-foreground dark:placeholder:text-muted-foreground dark:focus:border-ring dark:focus:bg-card"
              />
              {touched && !titleCheck.ok && <p className="text-xs text-red-600 dark:text-red-400">{titleCheck.message}</p>}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-[#374151] dark:text-foreground">Kuadran</span>
                <QuadrantPicker value={quadrant} disabled={isSaving} onChange={setQuadrant} ariaLabel="Pilih kuadran tugas manual" />
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-[#374151] dark:text-foreground">Tenggat</span>
                <DeadlinePicker value={deadline} disabled={isSaving} onChange={setDeadline} ariaLabel="Pilih tenggat tugas manual" />
              </div>
            </div>
            <DialogFooter>
              <button type="button" disabled={isSaving} onClick={() => onOpenChange(false)} className="cursor-pointer rounded-xl border border-[#e5e7eb] bg-white px-4 py-2 text-xs font-semibold text-[#4b5563] transition hover:bg-[#f3f4f6] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none dark:border-border dark:bg-card dark:text-foreground dark:hover:bg-accent">Batal</button>
              <button type="submit" disabled={!titleCheck.ok || isSaving} className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#2563eb] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1d4ed8] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50">
                {isSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>Tambah</span>
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <PastDeadlineConfirmDialog
        open={pastConfirmOpen}
        onOpenChange={setPastConfirmOpen}
        onConfirm={() => void saveTask(true)}
      />
    </>
  );
}
