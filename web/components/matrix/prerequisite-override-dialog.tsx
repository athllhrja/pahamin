"use client";

import { AlertTriangle } from "lucide-react";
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

interface PrerequisiteOverrideDialogProps {
  pending: { task: MatrixTaskItem; prerequisite: MatrixTaskItem } | null;
  onClose: () => void;
  onConfirmOverride: (taskId: string) => void;
}

export function PrerequisiteOverrideDialog({
  pending,
  onClose,
  onConfirmOverride,
}: PrerequisiteOverrideDialogProps) {
  return (
    <AlertDialog open={Boolean(pending)} onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <span>Tugas prasyarat belum selesai</span>
          </AlertDialogTitle>
          <AlertDialogDescription>
            Tugas <span className="font-semibold text-[#111827] dark:text-foreground">{pending?.task.judul}</span>{" "}
            bergantung pada prasyarat{" "}
            <span className="font-semibold text-[#111827] dark:text-foreground">{pending?.prerequisite.judul}</span>{" "}
            yang masih aktif. Tetap tandai selesai sekarang?
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Batal</AlertDialogCancel>
          <AlertDialogAction
            onClick={() => {
              if (!pending) return;
              const targetId = pending.task.id;
              onClose();
              onConfirmOverride(targetId);
            }}
          >
            Tetap Selesai
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
