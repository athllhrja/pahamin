"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { deleteSelfAccount } from "@/lib/profile/profile-actions";
import { deleteAccountSchema } from "@/lib/schemas/auth";

interface DeleteAccountDialogProps {
  disabled?: boolean;
}

export function DeleteAccountDialog({ disabled = false }: DeleteAccountDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [confirmation, setConfirmation] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) {
      setConfirmation("");
      setErrorMessage(null);
    }
  };

  const handleConfirmDelete = async () => {
    const parsed = deleteAccountSchema.safeParse({ confirmation });
    if (!parsed.success) {
      setErrorMessage(
        parsed.error.issues[0]?.message ??
          "Ketik HAPUS AKUN untuk mengonfirmasi penghapusan akun."
      );
      return;
    }
    setErrorMessage(null);
    setSubmitting(true);
    try {
      const result = await deleteSelfAccount(parsed.data.confirmation);
      if (!result.ok) {
        toast.error(result.message ?? "Gagal menghapus akun secara permanen.");
        return;
      }
      setOpen(false);
      toast.success("Akun beserta seluruh data belajar Anda telah dihapus.");
      router.replace("/login");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogTrigger
        type="button"
        disabled={disabled}
        className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-red-200 bg-red-50/70 px-4 py-3 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-red-900/50 dark:bg-red-950/25 dark:text-red-300 dark:hover:bg-red-950/45"
      >
        <Trash2 className="h-4 w-4" />
        <span>Hapus Akun Permanen</span>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2 text-red-700 dark:text-red-400">
            <AlertTriangle className="h-5 w-5" />
            <span>Hapus Akun Secara Permanen?</span>
          </AlertDialogTitle>
          <AlertDialogDescription>
            Tindakan ini tidak dapat dibatalkan. Profil, seluruh tugas matriks, dokumen PDF, potongan indeks, riwayat percakapan, serta akun autentikasi akan dihapus permanen. Ketik{" "}
            <strong className="font-semibold text-[#111827] dark:text-foreground">HAPUS AKUN</strong>{" "}
            untuk melanjutkan.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="space-y-3">
          <div>
            <label htmlFor="delete-account-confirmation" className="mb-1 block text-xs font-medium text-[#374151] dark:text-foreground">
              Konfirmasi Penghapusan
            </label>
            <input
              id="delete-account-confirmation"
              type="text"
              autoComplete="off"
              placeholder="HAPUS AKUN"
              value={confirmation}
              onChange={(event) => {
                setConfirmation(event.target.value);
                if (errorMessage) setErrorMessage(null);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  void handleConfirmDelete();
                }
              }}
              className="w-full rounded-xl border border-[#d1d5db] bg-[#f8fafc] px-3.5 py-2 text-sm text-[#111827] outline-none focus:border-red-500 focus:bg-white dark:border-border dark:bg-background dark:text-foreground"
            />
            {errorMessage && (
              <p className="mt-1 text-xs text-red-600">{errorMessage}</p>
            )}
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel type="button" disabled={submitting}>
              Batal
            </AlertDialogCancel>
            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleConfirmDelete()}
              className="inline-flex cursor-pointer items-center justify-center rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
            >
              {submitting ? "Menghapus..." : "Ya, Hapus Akun"}
            </button>
          </AlertDialogFooter>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
