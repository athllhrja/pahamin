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

interface ArchiveTaskDialogProps {
  task: MatrixTaskItem | null;
  onClose: () => void;
  onConfirm: (taskId: string) => void;
}

export function ArchiveTaskDialog({
  task,
  onClose,
  onConfirm,
}: ArchiveTaskDialogProps) {
  return (
    <AlertDialog open={Boolean(task)} onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Arsipkan tugas aktif ini?</AlertDialogTitle>
          <AlertDialogDescription>
            Tugas{" "}
            <span className="font-semibold text-[#111827] dark:text-foreground">
              {task?.judul}
            </span>{" "}
            belum berstatus Selesai. Mengarsipkannya akan menyembunyikan kartu dari papan aktif tanpa menghapus riwayatnya.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Batal</AlertDialogCancel>
          <AlertDialogAction
            onClick={() => {
              if (task) {
                onConfirm(task.id);
                onClose();
              }
            }}
          >
            Arsipkan
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
