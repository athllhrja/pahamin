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

interface DiscardDraftDialogProps {
  open: boolean;
  taskCount: number;
  onOpenChange: (open: boolean) => void;
  onConfirmDiscard: () => void;
}

export function DiscardDraftDialog({
  open,
  taskCount,
  onOpenChange,
  onConfirmDiscard,
}: DiscardDraftDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Buang draf ini?</AlertDialogTitle>
          <AlertDialogDescription>
            {taskCount} tugas pada draf tinjauan belum disimpan ke Matriks Tugas
            dan akan dihapus.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Kembali</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={() => {
              onOpenChange(false);
              onConfirmDiscard();
            }}
          >
            Buang draf
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
