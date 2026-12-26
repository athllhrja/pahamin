import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  CourseIconKey,
  CourseItem,
  SemesterItem,
} from "@/lib/schemas/academic";

const VALID_ICONS = new Set<string>([
  "book",
  "code",
  "flask",
  "calculator",
  "landmark",
  "pen",
]);

function isMissingRelation(error: { code?: string; message?: string }): boolean {
  return (
    error.code === "42P01" ||
    error.code === "PGRST205" ||
    Boolean(error.message?.includes("does not exist"))
  );
}

export function mapSemesterRows(
  rows: Array<Record<string, unknown>>
): SemesterItem[] {
  return rows.map((row) => ({
    id: String(row.semester_id),
    nama: String(row.nama),
    tanggalMulai: String(row.tanggal_mulai),
    tanggalSelesai: String(row.tanggal_selesai),
    aktif: Boolean(row.aktif),
  }));
}

export function mapCourseRows(
  rows: Array<Record<string, unknown>>
): CourseItem[] {
  return rows.map((row) => {
    const rawIcon = typeof row.ikon === "string" ? row.ikon : "book";
    return {
      id: String(row.matkul_id),
      semesterId: row.semester_id ? String(row.semester_id) : null,
      kode: typeof row.kode === "string" && row.kode ? row.kode : null,
      nama: String(row.nama),
      warna: typeof row.warna === "string" && row.warna ? row.warna : "#2563EB",
      ikon: (VALID_ICONS.has(rawIcon) ? rawIcon : "book") as CourseIconKey,
    };
  });
}

export async function fetchUserAcademicData(
  supabase: SupabaseClient,
  userId: string
): Promise<{ semesters: SemesterItem[]; courses: CourseItem[] }> {
  try {
    const [semesterRes, courseRes] = await Promise.all([
      supabase
        .from("periode_semester")
        .select("semester_id, nama, tanggal_mulai, tanggal_selesai, aktif")
        .eq("user_id", userId)
        .order("tanggal_mulai", { ascending: false }),
      supabase
        .from("mata_kuliah")
        .select("matkul_id, semester_id, kode, nama, warna, ikon")
        .eq("user_id", userId)
        .order("nama", { ascending: true }),
    ]);

    const semesters =
      semesterRes.error && !isMissingRelation(semesterRes.error)
        ? []
        : mapSemesterRows(
            (semesterRes.data ?? []) as Array<Record<string, unknown>>
          );
    if (semesterRes.error && !isMissingRelation(semesterRes.error)) {
      console.error("Gagal memuat periode semester:", semesterRes.error);
    }

    const courses =
      courseRes.error && !isMissingRelation(courseRes.error)
        ? []
        : mapCourseRows(
            (courseRes.data ?? []) as Array<Record<string, unknown>>
          );
    if (courseRes.error && !isMissingRelation(courseRes.error)) {
      console.error("Gagal memuat mata kuliah:", courseRes.error);
    }

    return { semesters, courses };
  } catch (err) {
    console.error("Kendala memuat data akademik:", err);
    return { semesters: [], courses: [] };
  }
}
