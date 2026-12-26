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

interface PastDeadlineConfirmDialogProps {
  open: boolean;
  count?: number;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

export function PastDeadlineConfirmDialog({
  open,
  count = 1,
  onOpenChange,
  onConfirm,
}: PastDeadlineConfirmDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Catat Tenggat di Masa Lalu?</AlertDialogTitle>
          <AlertDialogDescription>
            {count > 1
              ? `Ada ${count} tugas baru dengan tenggat di masa lalu.`
              : "Tenggat tugas yang dipilih sudah melewati hari ini (WIB)."}{" "}
            Lanjutkan menyimpan sebagai catatan retrospektif?
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Ubah Tenggat</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>
            Tetap Simpan
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
