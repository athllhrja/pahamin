"use client";

import { Cpu, ShieldCheck } from "lucide-react";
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
import type { AiModeInfo } from "@/lib/ai/client";
import { cn } from "@/lib/utils";

interface AiModeBadgeProps {
  aiMode: AiModeInfo;
}

export function AiModeBadge({ aiMode }: AiModeBadgeProps) {
  const isCloud = aiMode.provider === "gemini";
  return (
    <span
      className={cn(
        "inline-flex max-w-full items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
        isCloud
          ? "border-[#bfdbfe] bg-[#eff6ff] text-[#1e40af] dark:border-blue-800/60 dark:bg-blue-950/50 dark:text-blue-200"
          : "border-[#e5e7eb] bg-white text-[#4b5563] dark:border-border dark:bg-card dark:text-muted-foreground"
      )}
    >
      {isCloud ? (
        <ShieldCheck className="h-3 w-3 shrink-0 text-[#2563eb]" aria-hidden="true" />
      ) : (
        <Cpu className="h-3 w-3 shrink-0 text-[#4b5563] dark:text-muted-foreground" aria-hidden="true" />
      )}
      <span className="truncate">
        {isCloud
          ? `Mode Cloud Terenkripsi · ${aiMode.model}`
          : `Mode Lokal Tanpa Kirim Keluar · ${aiMode.model}`}
      </span>
    </span>
  );
}

interface CloudAiConsentDialogProps {
  open: boolean;
  modelName: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export function CloudAiConsentDialog({
  open,
  modelName,
  onCancel,
  onConfirm,
}: CloudAiConsentDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={(nextOpen) => { if (!nextOpen) onCancel(); }}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#2563eb]" />
            <span>Persetujuan Pemrosesan AI Cloud</span>
          </AlertDialogTitle>
          <AlertDialogDescription>
            Deployment aktif menggunakan mode cloud terenkripsi ({modelName}).
            Potongan teks PDF dan pertanyaan Anda dikirim melalui koneksi TLS
            ke penyedia AI cloud untuk membuat indeks vektor, ringkasan, dan
            jawaban RAG.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onCancel}>Batal</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>
            Setuju &amp; Lanjutkan
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
