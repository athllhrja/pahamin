"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { cn } from "cn";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getTaskQuadrant, QUADRANT_CONFIG } from "@/lib/matrix/quadrants";
import { taskFormSchema, type TaskFormInput } from "@/lib/schemas/matrix";
import type { MatrixTaskItem } from "@/types/domain";

interface EditTaskFormProps {
  task: MatrixTaskItem;
  onClose: () => void;
  onSave: (taskId: string, values: TaskFormInput) => Promise<void>;
}

function EditTaskForm({ task, onClose, onSave }: EditTaskFormProps) {
  const [urgent, setUrgent] = useState(task.mendesak);
  const [important, setImportant] = useState(task.penting);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<TaskFormInput>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      judul: task.judul,
      mendesak: task.mendesak,
      penting: task.penting,
    },
  });

  const targetQuadrant = QUADRANT_CONFIG.find(
    (q) => q.key === getTaskQuadrant({ mendesak: urgent, penting: important })
  );

  const handleToggleUrgent = () => {
    const next = !urgent;
    setUrgent(next);
    setValue("mendesak", next);
  };

  const handleToggleImportant = () => {
    const next = !important;
    setImportant(next);
    setValue("penting", next);
  };

  const submitEdit = async (values: TaskFormInput) => {
    await onSave(task.id, values);
    onClose();
  };

  return (
    <form onSubmit={handleSubmit(submitEdit)} noValidate className="flex flex-col gap-4">
      <div>
        <label htmlFor="edit-task-title" className="mb-1.5 block text-xs font-medium text-[#374151]">
          Judul Tugas
        </label>
        <input
          id="edit-task-title"
          type="text"
          {...register("judul")}
          className="w-full rounded-lg border border-[#d1d5db] bg-[#f8fafc] px-3 py-2 text-sm text-[#111827] outline-none focus:border-[#2563eb] focus:bg-white"
        />
        {errors.judul && (
          <p className="mt-1 text-xs text-red-600">{errors.judul.message}</p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleToggleUrgent}
          aria-pressed={urgent}
          className={cn(
            "cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition",
            urgent
              ? "border-[#2563eb] bg-[#eff6ff] text-[#2563eb]"
              : "border-[#d1d5db] bg-white text-[#6b7280]"
          )}
        >
          Mendesak: {urgent ? "Ya" : "Tidak"}
        </button>
        <button
          type="button"
          onClick={handleToggleImportant}
          aria-pressed={important}
          className={cn(
            "cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition",
            important
              ? "border-[#2563eb] bg-[#eff6ff] text-[#2563eb]"
              : "border-[#d1d5db] bg-white text-[#6b7280]"
          )}
        >
          Penting: {important ? "Ya" : "Tidak"}
        </button>
        {targetQuadrant && (
          <span className={cn("ml-auto rounded-md px-2.5 py-1 text-xs font-semibold", targetQuadrant.badgeClass)}>
            Kuadran: {targetQuadrant.label}
          </span>
        )}
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          Batal
        </Button>
        <Button type="submit" disabled={isSubmitting} className="bg-[#2563eb] text-white hover:bg-[#1d4ed8]">
          {isSubmitting ? "Menyimpan..." : "Simpan"}
        </Button>
      </DialogFooter>
    </form>
  );
}

interface EditTaskDialogProps {
  task: MatrixTaskItem | null;
  onClose: () => void;
  onSave: (taskId: string, values: TaskFormInput) => Promise<void>;
}

export function EditTaskDialog({ task, onClose, onSave }: EditTaskDialogProps) {
  return (
    <Dialog open={Boolean(task)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Ubah Detail Tugas</DialogTitle>
        </DialogHeader>
        {task && (
          <EditTaskForm
            key={task.id}
            task={task}
            onClose={onClose}
            onSave={onSave}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

interface DeleteTaskDialogProps {
  task: MatrixTaskItem | null;
  onClose: () => void;
  onConfirm: (taskId: string) => Promise<void>;
}

export function DeleteTaskDialog({
  task,
  onClose,
  onConfirm,
}: DeleteTaskDialogProps) {
  return (
    <AlertDialog open={Boolean(task)} onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Hapus Tugas Ini?</AlertDialogTitle>
          <AlertDialogDescription>
            Tugas &ldquo;{task?.judul ?? ""}&rdquo; akan dihapus permanen dari Matriks Eisenhower Anda.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onClose}>Batal</AlertDialogCancel>
          <AlertDialogAction
            onClick={() => {
              if (!task) return;
              void onConfirm(task.id).then(onClose);
            }}
            className="bg-red-600 text-white hover:bg-red-700"
          >
            Hapus Tugas
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
