"use client";

import { useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { BookMarked, Pencil, Plus, Trash2 } from "lucide-react";
import { CourseBadge } from "@/components/academic/course-badge";
import { CourseColorPicker } from "@/components/academic/course-color-picker";
import { SmoothSelect } from "@/components/ui/smooth-select";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  COURSE_ICON_OPTIONS, courseSchema,
  type CourseInput, type CourseItem,
} from "@/lib/schemas/academic";
import { useAcademicStore } from "@/lib/stores/academic-store";

const DEFAULT_COURSE_FORM: CourseInput = {
  nama: "", kode: "", semesterId: "", warna: "#2563EB", ikon: "book",
};

interface CourseSectionProps {
  userId: string;
}

export function CourseSection({ userId }: CourseSectionProps) {
  const semesters = useAcademicStore((state) => state.semesters);
  const courses = useAcademicStore((state) => state.courses);
  const addCourse = useAcademicStore((state) => state.addCourse);
  const updateCourse = useAcademicStore((state) => state.updateCourse);
  const deleteCourse = useAcademicStore((state) => state.deleteCourse);
  const [semesterFilter, setSemesterFilter] = useState("active");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<CourseItem | null>(null);
  const [pendingDelete, setPendingDelete] = useState<CourseItem | null>(null);

  const { control, register, handleSubmit, reset, setValue, formState: { errors, isSubmitting } } = useForm<CourseInput>({
    resolver: zodResolver(courseSchema) as never,
    defaultValues: DEFAULT_COURSE_FORM,
  });
  const preview = useWatch({ control });

  const activeSemesterIds = useMemo(
    () => new Set(semesters.filter((s) => s.aktif).map((s) => s.id)),
    [semesters]
  );

  const visibleCourses = useMemo(() => {
    if (semesterFilter === "all") return courses;
    if (semesterFilter === "active") return courses.filter((c) => c.semesterId === null || activeSemesterIds.has(c.semesterId));
    if (semesterFilter === "none") return courses.filter((c) => c.semesterId === null);
    return courses.filter((c) => c.semesterId === semesterFilter);
  }, [courses, semesterFilter, activeSemesterIds]);

  const openCreate = () => { setEditing(null); reset(DEFAULT_COURSE_FORM); setFormOpen(true); };

  const openEdit = (item: CourseItem) => {
    setEditing(item);
    reset({ nama: item.nama, kode: item.kode ?? "", semesterId: item.semesterId ?? "", warna: item.warna, ikon: item.ikon });
    setFormOpen(true);
  };

  const onSubmit = async (values: CourseInput) => {
    const ok = editing ? await updateCourse(editing.id, values) : await addCourse(userId, values);
    if (ok) { setFormOpen(false); setEditing(null); reset(DEFAULT_COURSE_FORM); }
  };

  const inputClass =
    "w-full rounded-xl border border-[#d1d5db] bg-[#f8fafc] px-3 py-2 text-xs text-[#111827] outline-none focus:border-[#2563eb] focus:bg-white dark:border-border dark:bg-background dark:text-foreground";

  return (
    <section className="rounded-2xl border border-[#e5e7eb] bg-white p-5 shadow-xs dark:border-border dark:bg-card">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#f3f4f6] pb-3 dark:border-border">
        <div className="flex items-center gap-2">
          <BookMarked className="h-4 w-4 text-[#2563eb]" />
          <h2 className="text-sm font-bold text-[#111827] dark:text-foreground">Daftar Mata Kuliah</h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SmoothSelect
            ariaLabel="Filter semester mata kuliah"
            value={semesterFilter}
            onValueChange={setSemesterFilter}
            className="w-auto min-w-[175px] px-2.5 py-1.5"
            options={[
              { value: "active", label: "Semester Aktif & Umum" },
              { value: "all", label: "Semua Semester" },
              { value: "none", label: "Tanpa Semester" },
              ...semesters.map((s) => ({ value: s.id, label: s.nama })),
            ]}
          />
          <button type="button" onClick={openCreate} className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-[#2563eb] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1d4ed8]">
            <Plus className="h-3.5 w-3.5" />
            <span>Tambah Mata Kuliah</span>
          </button>
        </div>
      </div>

      {formOpen && (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="mb-4 grid grid-cols-1 gap-3 rounded-xl border border-[#dbeafe] bg-[#eff6ff]/50 p-3.5 sm:grid-cols-2 dark:border-border dark:bg-accent/30">
          <div>
            <label htmlFor="mk-nama" className="mb-1 block text-[11px] font-medium text-[#374151] dark:text-foreground">Nama Mata Kuliah</label>
            <input id="mk-nama" type="text" placeholder="Struktur Data & Algoritma" {...register("nama")} className={inputClass} />
            {errors.nama && <p className="mt-1 text-[11px] text-red-600">{errors.nama.message}</p>}
          </div>
          <div>
            <label htmlFor="mk-kode" className="mb-1 block text-[11px] font-medium text-[#374151] dark:text-foreground">Kode (Opsional)</label>
            <input id="mk-kode" type="text" placeholder="IF-201" {...register("kode")} className={inputClass} />
            {errors.kode && <p className="mt-1 text-[11px] text-red-600">{errors.kode.message}</p>}
          </div>
          <div>
            <label htmlFor="mk-semester" className="mb-1 block text-[11px] font-medium text-[#374151] dark:text-foreground">Periode Semester</label>
            <SmoothSelect
              id="mk-semester"
              ariaLabel="Periode Semester"
              value={preview.semesterId ?? ""}
              onValueChange={(nextVal) => setValue("semesterId", nextVal, { shouldDirty: true, shouldValidate: true })}
              options={[
                { value: "", label: "Umum (tanpa semester)" },
                ...semesters.filter((s) => s.aktif || editing?.semesterId === s.id).map((s) => ({ value: s.id, label: s.nama })),
              ]}
            />
            {errors.semesterId && <p className="mt-1 text-[11px] text-red-600">{errors.semesterId.message}</p>}
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div>
              <label htmlFor="mk-ikon" className="mb-1 block text-[11px] font-medium text-[#374151] dark:text-foreground">Ikon Non-Warna</label>
              <SmoothSelect
                id="mk-ikon"
                ariaLabel="Ikon Non-Warna"
                value={preview.ikon ?? "book"}
                onValueChange={(nextVal) => setValue("ikon", nextVal as CourseInput["ikon"], { shouldDirty: true, shouldValidate: true })}
                options={COURSE_ICON_OPTIONS.map((opt) => ({ value: opt.key, label: opt.label }))}
              />
            </div>
            <CourseColorPicker
              value={preview.warna || "#2563EB"}
              error={errors.warna?.message}
              onChange={(hex) => setValue("warna", hex, { shouldDirty: true, shouldValidate: true })}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 sm:col-span-2">
            <div className="flex items-center gap-2 text-[11px] text-[#6b7280] dark:text-muted-foreground">
              <span>Pratinjau:</span>
              <CourseBadge course={{
                id: "preview", semesterId: null,
                nama: preview.nama?.trim() || "Contoh Mata Kuliah", kode: preview.kode?.trim() || null,
                warna: preview.warna || "#2563EB", ikon: preview.ikon || "book",
              }} />
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setFormOpen(false)} className="cursor-pointer rounded-lg border border-[#e5e7eb] bg-white px-3 py-1.5 text-xs font-medium text-[#4b5563] dark:border-border dark:bg-card dark:text-foreground">Batal</button>
              <button type="submit" disabled={isSubmitting} className="cursor-pointer rounded-lg bg-[#2563eb] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1d4ed8] disabled:opacity-60">
                {isSubmitting ? "Menyimpan..." : editing ? "Perbarui" : "Simpan"}
              </button>
            </div>
          </div>
        </form>
      )}

      {visibleCourses.length === 0 ? (
        <p className="py-4 text-center text-xs text-[#6b7280] dark:text-muted-foreground">Belum ada mata kuliah pada filter terpilih.</p>
      ) : (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleCourses.map((course) => {
            const semName = semesters.find((s) => s.id === course.semesterId)?.nama;
            return (
              <div key={course.id} className="flex items-center justify-between gap-2 rounded-xl border border-[#e5e7eb] bg-[#f8fafc] p-3 dark:border-border dark:bg-background">
                <div className="min-w-0 space-y-1">
                  <CourseBadge course={course} />
                  <p className="truncate text-[11px] text-[#6b7280] dark:text-muted-foreground">{semName ?? "Umum"}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button type="button" aria-label={`Edit mata kuliah ${course.nama}`} onClick={() => openEdit(course)} className="cursor-pointer rounded-lg p-1.5 text-[#6b7280] hover:bg-white hover:text-[#2563eb] dark:hover:bg-accent"><Pencil className="h-3.5 w-3.5" /></button>
                  <button type="button" aria-label={`Hapus mata kuliah ${course.nama}`} onClick={() => setPendingDelete(course)} className="cursor-pointer rounded-lg p-1.5 text-[#6b7280] hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <AlertDialog open={Boolean(pendingDelete)} onOpenChange={(open) => !open && setPendingDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus mata kuliah?</AlertDialogTitle>
            <AlertDialogDescription>Tugas dan dokumen yang tertaut ke {pendingDelete?.nama} akan tetap tersimpan tanpa asosiasi mata kuliah.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={() => { if (pendingDelete) { void deleteCourse(pendingDelete.id); setPendingDelete(null); } }}>Hapus</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
