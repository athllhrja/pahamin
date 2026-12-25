"use client";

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
import type { MatrixTaskItem } from "@/lib/schemas/matrix";

interface DeleteTaskDialogProps {
  task: MatrixTaskItem | null;
  onClose: () => void;
  onConfirm: (taskId: string) => void;
}

export function DeleteTaskDialog({
  task,
  onClose,
  onConfirm,
}: DeleteTaskDialogProps) {
  return (
    <AlertDialog
      open={Boolean(task)}
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Hapus tugas ini?</AlertDialogTitle>
          <AlertDialogDescription>
            Tugas{" "}
            <span className="font-semibold text-[#111827] dark:text-foreground">
              {task?.judul}
            </span>{" "}
            akan dihapus permanen dari Matriks Tugas.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Batal</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={() => {
              if (!task) return;
              const targetId = task.id;
              onClose();
              onConfirm(targetId);
            }}
          >
            Hapus
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
