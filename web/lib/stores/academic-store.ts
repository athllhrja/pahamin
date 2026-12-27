import { create } from "zustand";
import { toast } from "sonner";
import { logUserActivity } from "@/lib/activity/log-activity";
import {
  courseSchema,
  semesterSchema,
  type CourseInput,
  type CourseItem,
  type SemesterInput,
  type SemesterItem,
} from "@/lib/schemas/academic";
import { createClient } from "@/lib/supabase/client";

interface AcademicState {
  semesters: SemesterItem[];
  courses: CourseItem[];
  selectedSemesterFilter: string;
  selectedCourseFilter: string;
  hydrate: (semesters: SemesterItem[], courses: CourseItem[]) => void;
  setSelectedSemesterFilter: (semesterId: string) => void;
  setSelectedCourseFilter: (courseId: string) => void;
  addSemester: (userId: string, input: SemesterInput) => Promise<boolean>;
  updateSemester: (id: string, input: SemesterInput) => Promise<boolean>;
  toggleSemesterActive: (id: string) => Promise<boolean>;
  deleteSemester: (id: string) => Promise<boolean>;
  addCourse: (userId: string, input: CourseInput) => Promise<boolean>;
  updateCourse: (id: string, input: CourseInput) => Promise<boolean>;
  deleteCourse: (id: string) => Promise<boolean>;
}

function canUseSupabase(userId: string): boolean {
  return Boolean(
    userId &&
      userId !== "demo-user" &&
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export const useAcademicStore = create<AcademicState>((set, get) => ({
  semesters: [],
  courses: [],
  selectedSemesterFilter: "all",
  selectedCourseFilter: "all",

  hydrate: (semesters, courses) => set({ semesters, courses }),
  setSelectedSemesterFilter: (semesterId) =>
    set({ selectedSemesterFilter: semesterId }),
  setSelectedCourseFilter: (courseId) =>
    set({ selectedCourseFilter: courseId }),

  addSemester: async (userId, input) => {
    const parsed = semesterSchema.safeParse(input);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Data semester tidak valid.");
      return false;
    }
    const nextItem: SemesterItem = {
      id: crypto.randomUUID(),
      ...parsed.data,
    };
    const previous = get().semesters;
    set({ semesters: [nextItem, ...previous] });

    if (!canUseSupabase(userId)) {
      toast.success("Semester ditambahkan.");
      return true;
    }

    const supabase = createClient();
    const { error } = await supabase.from("periode_semester").insert({
      semester_id: nextItem.id,
      user_id: userId,
      nama: nextItem.nama,
      tanggal_mulai: nextItem.tanggalMulai,
      tanggal_selesai: nextItem.tanggalSelesai,
      aktif: nextItem.aktif,
    });
    if (error) {
      console.error("Gagal menambah semester:", error);
      set({ semesters: previous });
      toast.error("Gagal menyimpan periode semester.");
      return false;
    }
    toast.success("Semester ditambahkan.");
    void logUserActivity({
      userId,
      aksi: "tambah_semester",
      entitasJenis: "semester",
      entitasId: nextItem.id,
      ringkasan: `Menambah semester "${nextItem.nama}"`,
    });
    return true;
  },

  updateSemester: async (id, input) => {
    const parsed = semesterSchema.safeParse(input);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Data semester tidak valid.");
      return false;
    }
    const previous = get().semesters;
    set({
      semesters: previous.map((s) => (s.id === id ? { ...s, ...parsed.data } : s)),
    });
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      toast.success("Semester diperbarui.");
      return true;
    }
    const supabase = createClient();
    const { error } = await supabase
      .from("periode_semester")
      .update({
        nama: parsed.data.nama,
        tanggal_mulai: parsed.data.tanggalMulai,
        tanggal_selesai: parsed.data.tanggalSelesai,
        aktif: parsed.data.aktif,
      })
      .eq("semester_id", id);
    if (error) {
      console.error("Gagal mengubah semester:", error);
      set({ semesters: previous });
      toast.error("Gagal memperbarui semester.");
      return false;
    }
    toast.success("Semester diperbarui.");
    return true;
  },

  toggleSemesterActive: async (id) => {
    const target = get().semesters.find((s) => s.id === id);
    if (!target) return false;
    return get().updateSemester(id, {
      nama: target.nama,
      tanggalMulai: target.tanggalMulai,
      tanggalSelesai: target.tanggalSelesai,
      aktif: !target.aktif,
    });
  },

  deleteSemester: async (id) => {
    const prevSemesters = get().semesters;
    const prevCourses = get().courses;
    set({
      semesters: prevSemesters.filter((s) => s.id !== id),
      courses: prevCourses.map((c) =>
        c.semesterId === id ? { ...c, semesterId: null } : c
      ),
    });
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      toast.success("Semester dihapus.");
      return true;
    }
    const supabase = createClient();
    const { error } = await supabase
      .from("periode_semester")
      .delete()
      .eq("semester_id", id);
    if (error) {
      console.error("Gagal menghapus semester:", error);
      set({ semesters: prevSemesters, courses: prevCourses });
      toast.error("Gagal menghapus semester.");
      return false;
    }
    toast.success("Semester dihapus.");
    return true;
  },

  addCourse: async (userId, input) => {
    const parsed = courseSchema.safeParse(input);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Data mata kuliah tidak valid.");
      return false;
    }
    const nextItem: CourseItem = {
      id: crypto.randomUUID(),
      ...parsed.data,
    };
    const previous = get().courses;
    set({ courses: [...previous, nextItem].sort((a, b) => a.nama.localeCompare(b.nama)) });
    if (!canUseSupabase(userId)) {
      toast.success("Mata kuliah ditambahkan.");
      return true;
    }
    const supabase = createClient();
    const { error } = await supabase.from("mata_kuliah").insert({
      matkul_id: nextItem.id,
      user_id: userId,
      semester_id: nextItem.semesterId,
      kode: nextItem.kode,
      nama: nextItem.nama,
      warna: nextItem.warna,
      ikon: nextItem.ikon,
    });
    if (error) {
      console.error("Gagal menambah mata kuliah:", error);
      set({ courses: previous });
      toast.error(
        error.code === "23505"
          ? "Nama mata kuliah sudah ada pada semester ini."
          : "Gagal menyimpan mata kuliah."
      );
      return false;
    }
    toast.success("Mata kuliah ditambahkan.");
    void logUserActivity({
      userId,
      aksi: "tambah_matkul",
      entitasJenis: "mata_kuliah",
      entitasId: nextItem.id,
      ringkasan: `Menambah mata kuliah "${nextItem.nama}"`,
    });
    return true;
  },

  updateCourse: async (id, input) => {
    const parsed = courseSchema.safeParse(input);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Data mata kuliah tidak valid.");
      return false;
    }
    const previous = get().courses;
    set({
      courses: previous.map((c) => (c.id === id ? { ...c, ...parsed.data } : c)),
    });
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      toast.success("Mata kuliah diperbarui.");
      return true;
    }
    const supabase = createClient();
    const { error } = await supabase
      .from("mata_kuliah")
      .update({
        semester_id: parsed.data.semesterId,
        kode: parsed.data.kode,
        nama: parsed.data.nama,
        warna: parsed.data.warna,
        ikon: parsed.data.ikon,
      })
      .eq("matkul_id", id);
    if (error) {
      console.error("Gagal mengubah mata kuliah:", error);
      set({ courses: previous });
      toast.error(
        error.code === "23505"
          ? "Nama mata kuliah sudah ada pada semester ini."
          : "Gagal memperbarui mata kuliah."
      );
      return false;
    }
    toast.success("Mata kuliah diperbarui.");
    return true;
  },

  deleteCourse: async (id) => {
    const previous = get().courses;
    set({ courses: previous.filter((c) => c.id !== id) });
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      toast.success("Mata kuliah dihapus.");
      return true;
    }
    const supabase = createClient();
    const { error } = await supabase
      .from("mata_kuliah")
      .delete()
      .eq("matkul_id", id);
    if (error) {
      console.error("Gagal menghapus mata kuliah:", error);
      set({ courses: previous });
      toast.error("Gagal menghapus mata kuliah.");
      return false;
    }
    const targetCourse = previous.find((c) => c.id === id);
    toast.success("Mata kuliah dihapus.");
    void logUserActivity({
      aksi: "hapus_matkul",
      entitasJenis: "mata_kuliah",
      entitasId: id,
      ringkasan: targetCourse
        ? `Menghapus mata kuliah "${targetCourse.nama}"`
        : "Menghapus mata kuliah",
    });
    return true;
  },
}));
