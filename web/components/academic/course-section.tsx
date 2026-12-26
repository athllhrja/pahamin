"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { BookMarked, Pencil, Plus, Trash2 } from "lucide-react";
import { CourseBadge } from "@/components/academic/course-badge";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  COURSE_COLOR_OPTIONS, COURSE_ICON_OPTIONS, courseSchema,
  type CourseInput, type CourseItem,
} from "@/lib/schemas/academic";
import { useAcademicStore } from "@/lib/stores/academic-store";

const DEFAULT_COURSE_FORM: CourseInput = {
  nama: "", kode: null, semesterId: null, warna: "#2563EB", ikon: "book",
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

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<CourseInput>({
    resolver: zodResolver(courseSchema) as never,
    defaultValues: DEFAULT_COURSE_FORM,
  });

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
    reset({ nama: item.nama, kode: item.kode, semesterId: item.semesterId, warna: item.warna, ikon: item.ikon });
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
          <select
            aria-label="Filter semester mata kuliah"
            value={semesterFilter}
            onChange={(event) => setSemesterFilter(event.target.value)}
            className="rounded-xl border border-[#e5e7eb] bg-[#f8fafc] px-2.5 py-1.5 text-xs text-[#111827] dark:border-border dark:bg-background dark:text-foreground"
          >
            <option value="active">Semester Aktif &amp; Umum</option>
            <option value="all">Semua Semester</option>
            <option value="none">Tanpa Semester</option>
            {semesters.map((s) => (
              <option key={s.id} value={s.id}>{s.nama}</option>
            ))}
          </select>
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
            <select id="mk-semester" {...register("semesterId")} className={inputClass}>
              <option value="">Umum (tanpa semester)</option>
              {semesters.filter((s) => s.aktif || editing?.semesterId === s.id).map((s) => (
                <option key={s.id} value={s.id}>{s.nama}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="mk-ikon" className="mb-1 block text-[11px] font-medium text-[#374151] dark:text-foreground">Ikon Non-Warna</label>
              <select id="mk-ikon" {...register("ikon")} className={inputClass}>
                {COURSE_ICON_OPTIONS.map((opt) => <option key={opt.key} value={opt.key}>{opt.label}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="mk-warna" className="mb-1 block text-[11px] font-medium text-[#374151] dark:text-foreground">Warna</label>
              <select id="mk-warna" {...register("warna")} className={inputClass}>
                {COURSE_COLOR_OPTIONS.map((hex) => <option key={hex} value={hex}>{hex}</option>)}
              </select>
            </div>
          </div>
          <div className="flex items-center justify-end gap-2 sm:col-span-2">
            <button type="button" onClick={() => setFormOpen(false)} className="cursor-pointer rounded-lg border border-[#e5e7eb] bg-white px-3 py-1.5 text-xs font-medium text-[#4b5563] dark:border-border dark:bg-card dark:text-foreground">Batal</button>
            <button type="submit" disabled={isSubmitting} className="cursor-pointer rounded-lg bg-[#2563eb] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1d4ed8] disabled:opacity-60">
              {isSubmitting ? "Menyimpan..." : editing ? "Perbarui" : "Simpan"}
            </button>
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
            <AlertDialogDescription>
              Tugas dan dokumen yang tertaut ke {pendingDelete?.nama} akan tetap tersimpan tanpa asosiasi mata kuliah.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={() => { if (pendingDelete) { void deleteCourse(pendingDelete.id); setPendingDelete(null); } }}>
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
