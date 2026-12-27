"use client";

import { useState, type FormEvent } from "react";
import { AlertTriangle, CheckCircle2, Loader2, Wrench } from "lucide-react";
import { toast } from "sonner";
import { updateMaintenanceSettings } from "@/app/admin/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  adminMaintenanceSchema,
  type AdminMaintenance,
} from "@/lib/schemas/admin";
import { cn } from "@/lib/utils";

interface MaintenancePanelProps {
  initial: AdminMaintenance;
}

export function MaintenancePanel({ initial }: MaintenancePanelProps) {
  const [aktif, setAktif] = useState(initial.aktif);
  const [pesan, setPesan] = useState(initial.pesan);
  const [saving, setSaving] = useState(false);

  const validation = adminMaintenanceSchema.safeParse({ aktif, pesan });
  const errorMessage = validation.success
    ? null
    : (validation.error.issues[0]?.message ?? "Pengaturan tidak valid.");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving || !validation.success) {
      return;
    }
    setSaving(true);
    try {
      const resultError = await updateMaintenanceSettings({
        aktif,
        pesan: pesan.trim(),
      });
      if (resultError) {
        toast.error(resultError);
        return;
      }
      toast.success(
        aktif
          ? "Mode pemeliharaan diaktifkan."
          : "Mode pemeliharaan dinonaktifkan."
      );
    } catch (error) {
      console.error("Gagal menyimpan mode pemeliharaan", error);
      toast.error("Gagal menyimpan pengaturan pemeliharaan.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <Card className="ui-enter gap-5 p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                aktif
                  ? "bg-amber-100 text-amber-700"
                  : "bg-[#eff6ff] text-[#2563eb]"
              )}
            >
              <Wrench className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-semibold">Mode Pemeliharaan</h2>
              <p className="text-xs text-muted-foreground">
                Saat aktif, pengguna biasa diarahkan ke halaman pemeliharaan
                sementara admin tetap dapat mengakses aplikasi.
              </p>
            </div>
          </div>
          <Badge variant={aktif ? "destructive" : "secondary"}>
            {aktif ? "Aktif" : "Nonaktif"}
          </Badge>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="flex items-center justify-between gap-4 rounded-2xl border bg-muted/30 p-4">
            <div>
              <p className="text-sm font-semibold">
                Aktifkan halaman pemeliharaan
              </p>
              <p className="text-xs text-muted-foreground">
                Gunakan saat melakukan pembaruan backend, database, atau model
                AI.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={aktif}
              aria-label="Aktifkan mode pemeliharaan"
              disabled={saving}
              onClick={() => setAktif((prev) => !prev)}
              className={cn(
                "relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50",
                aktif ? "bg-[#2563eb]" : "bg-[#cbd5e1]"
              )}
            >
              <span
                className={cn(
                  "inline-block h-5 w-5 rounded-full bg-white shadow-xs transition",
                  aktif ? "translate-x-6" : "translate-x-1"
                )}
              />
            </button>
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="maintenance-message"
              className="text-sm font-semibold"
            >
              Pesan untuk pengguna
            </label>
            <textarea
              id="maintenance-message"
              rows={3}
              maxLength={500}
              disabled={saving}
              value={pesan}
              onChange={(event) => setPesan(event.target.value)}
              placeholder="Tulis informasi pemeliharaan dan estimasi selesai..."
              className="w-full resize-none rounded-xl border bg-background px-3.5 py-2.5 text-sm outline-none transition focus:border-[#2563eb] focus:ring-2 focus:ring-[#2563eb]/20 disabled:opacity-60"
            />
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-red-600">{errorMessage ?? ""}</span>
              <span className="text-muted-foreground">{pesan.length}/500</span>
            </div>
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={saving || !validation.success}
              className="cursor-pointer bg-[#2563eb] text-white hover:bg-[#1d4ed8]"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : aktif ? (
                <AlertTriangle className="h-4 w-4" />
              ) : (
                <CheckCircle2 className="h-4 w-4" />
              )}
              <span>{saving ? "Menyimpan..." : "Simpan pengaturan"}</span>
            </Button>
          </div>
        </form>
      </Card>

      <Card className="ui-enter ui-enter-delay-1 gap-3 p-5 shadow-sm">
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Pratinjau pesan pengguna
        </p>
        <div className="rounded-2xl border bg-[#f8fafc] p-5 text-center">
          <p className="text-base font-bold text-[#111827]">
            PahaMIn Sedang Dalam Pemeliharaan
          </p>
          <p className="mt-2 text-sm leading-relaxed text-[#6b7280]">
            {pesan.trim() || "Pesan pemeliharaan akan tampil di sini."}
          </p>
        </div>
      </Card>
    </div>
  );
}
