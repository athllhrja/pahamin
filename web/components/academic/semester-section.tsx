"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Archive, CalendarRange, CheckCircle2, Pencil, Plus, Trash2 } from "lucide-react";
import { SemesterDateField } from "@/components/academic/semester-date-field";
import { formatIndonesianDate } from "@/components/tasks/calendar-grid";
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
import { semesterSchema, type SemesterInput, type SemesterItem } from "@/lib/schemas/academic";
import { useAcademicStore } from "@/lib/stores/academic-store";
import { cn } from "@/lib/utils";

interface SemesterSectionProps {
  userId: string;
}

export function SemesterSection({ userId }: SemesterSectionProps) {
  const semesters = useAcademicStore((state) => state.semesters);
  const addSemester = useAcademicStore((state) => state.addSemester);
  const updateSemester = useAcademicStore((state) => state.updateSemester);
  const toggleSemesterActive = useAcademicStore((state) => state.toggleSemesterActive);
  const deleteSemester = useAcademicStore((state) => state.deleteSemester);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<SemesterItem | null>(null);
  const [pendingDelete, setPendingDelete] = useState<SemesterItem | null>(null);

  const {
    control,
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<SemesterInput>({
    resolver: zodResolver(semesterSchema) as never,
    defaultValues: { nama: "", tanggalMulai: "", tanggalSelesai: "", aktif: true },
  });
  const tanggalMulai = useWatch({ control, name: "tanggalMulai" });
  const tanggalSelesai = useWatch({ control, name: "tanggalSelesai" });

  const openCreate = () => {
    setEditing(null);
    reset({ nama: "", tanggalMulai: "", tanggalSelesai: "", aktif: true });
    setFormOpen(true);
  };

  const openEdit = (item: SemesterItem) => {
    setEditing(item);
    reset({
      nama: item.nama,
      tanggalMulai: item.tanggalMulai,
      tanggalSelesai: item.tanggalSelesai,
      aktif: item.aktif,
    });
    setFormOpen(true);
  };

  const onSubmit = async (values: SemesterInput) => {
    const ok = editing
      ? await updateSemester(editing.id, values)
      : await addSemester(userId, values);
    if (ok) {
      setFormOpen(false);
      setEditing(null);
      reset({ nama: "", tanggalMulai: "", tanggalSelesai: "", aktif: true });
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[#d1d5db] bg-[#f8fafc] px-3 py-2 text-xs text-[#111827] outline-none focus:border-[#2563eb] focus:bg-white dark:border-border dark:bg-background dark:text-foreground";

  return (
    <section className="rounded-2xl border border-[#e5e7eb] bg-white p-5 shadow-xs dark:border-border dark:bg-card">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#f3f4f6] pb-3 dark:border-border">
        <div className="flex items-center gap-2">
          <CalendarRange className="h-4 w-4 text-[#2563eb]" />
          <h2 className="text-sm font-bold text-[#111827] dark:text-foreground">Periode Semester</h2>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-[#2563eb] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#1d4ed8]"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Tambah Semester</span>
        </button>
      </div>

      {formOpen && (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="mb-4 grid grid-cols-1 gap-3 rounded-xl border border-[#dbeafe] bg-[#eff6ff]/50 p-3.5 sm:grid-cols-3 dark:border-border dark:bg-accent/30">
          <div>
            <label htmlFor="sem-nama" className="mb-1 block text-[11px] font-medium text-[#374151] dark:text-foreground">Nama Semester</label>
            <input id="sem-nama" type="text" placeholder="Ganjil 2026/2027" {...register("nama")} className={inputClass} />
            {errors.nama && <p className="mt-1 text-[11px] text-red-600">{errors.nama.message}</p>}
          </div>
          <SemesterDateField
            id="sem-mulai"
            label="Tanggal Mulai"
            value={tanggalMulai ?? ""}
            placeholder="Pilih tanggal mulai"
            error={errors.tanggalMulai?.message}
            onChange={(nextDate) => setValue("tanggalMulai", nextDate, { shouldDirty: true, shouldValidate: true })}
          />
          <SemesterDateField
            id="sem-selesai"
            label="Tanggal Selesai"
            value={tanggalSelesai ?? ""}
            placeholder="Pilih tanggal selesai"
            anchorDate={tanggalMulai}
            error={errors.tanggalSelesai?.message}
            onChange={(nextDate) => setValue("tanggalSelesai", nextDate, { shouldDirty: true, shouldValidate: true })}
          />
          <div className="flex items-center justify-end gap-2 sm:col-span-3">
            <button type="button" onClick={() => setFormOpen(false)} className="cursor-pointer rounded-lg border border-[#e5e7eb] bg-white px-3 py-1.5 text-xs font-medium text-[#4b5563] dark:border-border dark:bg-card dark:text-foreground">
              Batal
            </button>
            <button type="submit" disabled={isSubmitting} className="cursor-pointer rounded-lg bg-[#2563eb] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1d4ed8] disabled:opacity-60">
              {isSubmitting ? "Menyimpan..." : editing ? "Perbarui" : "Simpan"}
            </button>
          </div>
        </form>
      )}

      {semesters.length === 0 ? (
        <p className="py-4 text-center text-xs text-[#6b7280] dark:text-muted-foreground">
          Belum ada periode semester. Tambahkan semester agar mata kuliah dapat dikelompokkan.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {semesters.map((item) => (
            <div key={item.id} className={cn("flex items-center justify-between gap-2 rounded-xl border p-3", item.aktif ? "border-[#dbeafe] bg-[#f8fafc] dark:border-border dark:bg-background" : "border-[#e5e7eb] bg-[#f3f4f6]/60 opacity-80 dark:border-border dark:bg-muted/40")}>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-xs font-bold text-[#111827] dark:text-foreground">{item.nama}</span>
                  <span className={cn("inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-semibold", item.aktif ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300" : "bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300")}>
                    {item.aktif ? <CheckCircle2 className="h-2.5 w-2.5" /> : <Archive className="h-2.5 w-2.5" />}
                    {item.aktif ? "Aktif" : "Diarsipkan"}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-[#6b7280] dark:text-muted-foreground">
                  {formatIndonesianDate(item.tanggalMulai)} – {formatIndonesianDate(item.tanggalSelesai)}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button type="button" onClick={() => void toggleSemesterActive(item.id)} className="cursor-pointer rounded-lg px-2 py-1 text-[11px] font-medium text-[#2563eb] hover:bg-[#eff6ff] dark:hover:bg-accent">
                  {item.aktif ? "Arsipkan" : "Aktifkan"}
                </button>
                <button type="button" aria-label={`Edit semester ${item.nama}`} onClick={() => openEdit(item)} className="cursor-pointer rounded-lg p-1.5 text-[#6b7280] hover:bg-white hover:text-[#2563eb] dark:hover:bg-accent">
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button type="button" aria-label={`Hapus semester ${item.nama}`} onClick={() => setPendingDelete(item)} className="cursor-pointer rounded-lg p-1.5 text-[#6b7280] hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <AlertDialog open={Boolean(pendingDelete)} onOpenChange={(open) => !open && setPendingDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus periode semester?</AlertDialogTitle>
            <AlertDialogDescription>
              Mata kuliah di dalam {pendingDelete?.nama} akan tetap disimpan sebagai mata kuliah umum tanpa semester.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={() => { if (pendingDelete) { void deleteSemester(pendingDelete.id); setPendingDelete(null); } }}>
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
