"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SmoothSelect } from "@/components/ui/smooth-select";
import type { CourseItem } from "@/lib/schemas/academic";
import {
  AGENDA_KINDS,
  agendaSchema,
  toJakartaDateTimeInput,
  toJakartaOffsetIso,
  type AgendaInput,
  type AgendaItem,
} from "@/lib/schemas/calendar";
import { useCalendarStore } from "@/lib/stores/calendar-store";

interface CalendarAgendaDialogProps {
  open: boolean;
  userId: string;
  selectedDate: string;
  editingAgenda: AgendaItem | null;
  courses: CourseItem[];
  onOpenChange: (open: boolean) => void;
}

export function CalendarAgendaDialog({
  open,
  userId,
  selectedDate,
  editingAgenda,
  courses,
  onOpenChange,
}: CalendarAgendaDialogProps) {
  const {
    control,
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<AgendaInput>({
    resolver: zodResolver(agendaSchema),
    defaultValues: {
      judul: "",
      jenis: "kuliah",
      matkulId: "",
      mulaiPada: `${selectedDate}T08:00`,
      selesaiPada: `${selectedDate}T10:00`,
    },
  });
  const jenisValue = useWatch({ control, name: "jenis" });
  const matkulValue = useWatch({ control, name: "matkulId" });

  useEffect(() => {
    if (!open) return;
    if (editingAgenda) {
      reset({
        judul: editingAgenda.judul,
        jenis: editingAgenda.jenis,
        matkulId: editingAgenda.matkulId ?? "",
        mulaiPada: toJakartaDateTimeInput(editingAgenda.mulaiPada),
        selesaiPada: toJakartaDateTimeInput(editingAgenda.selesaiPada),
      });
    } else {
      reset({
        judul: "",
        jenis: "kuliah",
        matkulId: "",
        mulaiPada: `${selectedDate}T08:00`,
        selesaiPada: `${selectedDate}T10:00`,
      });
    }
  }, [open, editingAgenda, selectedDate, reset]);

  const onSubmit = async (values: AgendaInput) => {
    const payload: AgendaInput = {
      ...values,
      matkulId: values.matkulId ?? null,
      mulaiPada: toJakartaOffsetIso(values.mulaiPada),
      selesaiPada: toJakartaOffsetIso(values.selesaiPada),
    };
    const store = useCalendarStore.getState();
    const ok = editingAgenda
      ? await store.updateAgenda(editingAgenda.id, payload)
      : await store.addAgenda(userId, payload);
    if (ok) {
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{editingAgenda ? "Ubah Agenda Akademik" : "Tambah Agenda Akademik"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-3.5">
          <div>
            <label htmlFor="agenda-judul" className="mb-1 block text-xs font-medium text-[#374151] dark:text-foreground">
              Judul Agenda
            </label>
            <input
              id="agenda-judul"
              type="text"
              placeholder="Contoh: UTS Basis Data"
              {...register("judul")}
              className="w-full rounded-xl border border-[#d1d5db] bg-[#f8fafc] px-3 py-2 text-sm text-[#111827] outline-none focus:border-[#2563eb] focus:bg-white dark:border-border dark:bg-background dark:text-foreground"
            />
            {errors.judul && <p className="mt-1 text-xs text-red-600">{errors.judul.message}</p>}
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="agenda-jenis" className="mb-1 block text-xs font-medium text-[#374151] dark:text-foreground">
                Jenis Agenda
              </label>
              <SmoothSelect
                id="agenda-jenis"
                ariaLabel="Jenis Agenda"
                value={jenisValue ?? "kuliah"}
                options={AGENDA_KINDS.map((kind) => ({ value: kind.key, label: kind.label }))}
                onValueChange={(nextVal) => setValue("jenis", nextVal as AgendaInput["jenis"], { shouldDirty: true, shouldValidate: true })}
                className="py-2 text-sm font-normal"
              />
            </div>
            <div>
              <label htmlFor="agenda-matkul" className="mb-1 block text-xs font-medium text-[#374151] dark:text-foreground">
                Mata Kuliah
              </label>
              <SmoothSelect
                id="agenda-matkul"
                ariaLabel="Mata Kuliah"
                value={matkulValue ?? ""}
                options={[
                  { value: "", label: "Umum / Tanpa Matkul" },
                  ...courses.map((course) => ({ value: course.id, label: course.nama })),
                ]}
                onValueChange={(nextVal) => setValue("matkulId", nextVal, { shouldDirty: true, shouldValidate: true })}
                className="py-2 text-sm font-normal"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="agenda-mulai" className="mb-1 block text-xs font-medium text-[#374151] dark:text-foreground">
                Mulai (WIB)
              </label>
              <input
                id="agenda-mulai"
                type="datetime-local"
                {...register("mulaiPada")}
                className="w-full rounded-xl border border-[#d1d5db] bg-white px-3 py-2 text-xs text-[#111827] outline-none focus:border-[#2563eb] dark:border-border dark:bg-background dark:text-foreground"
              />
              {errors.mulaiPada && <p className="mt-1 text-xs text-red-600">{errors.mulaiPada.message}</p>}
            </div>
            <div>
              <label htmlFor="agenda-selesai" className="mb-1 block text-xs font-medium text-[#374151] dark:text-foreground">
                Selesai (WIB)
              </label>
              <input
                id="agenda-selesai"
                type="datetime-local"
                {...register("selesaiPada")}
                className="w-full rounded-xl border border-[#d1d5db] bg-white px-3 py-2 text-xs text-[#111827] outline-none focus:border-[#2563eb] dark:border-border dark:bg-background dark:text-foreground"
              />
              {errors.selesaiPada && <p className="mt-1 text-xs text-red-600">{errors.selesaiPada.message}</p>}
            </div>
          </div>
          <DialogFooter className="pt-2">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="cursor-pointer rounded-xl border border-[#e5e7eb] px-4 py-2 text-xs font-semibold text-[#374151] hover:bg-[#f3f4f6] dark:border-border dark:text-foreground"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="cursor-pointer rounded-xl bg-[#2563eb] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1d4ed8] disabled:opacity-60"
            >
              {isSubmitting ? "Menyimpan..." : editingAgenda ? "Simpan Agenda" : "Tambah Agenda"}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
