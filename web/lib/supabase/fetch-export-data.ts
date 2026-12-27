import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { ActivityLogEntry } from "@/lib/activity/log-activity";
import type {
  ExportDocumentRecord,
  PortableExportBundle,
} from "@/lib/activity/export-user-data";
import { getTaskQuadrant } from "@/lib/schemas/matrix";
import { fetchUserAcademicData } from "@/lib/supabase/fetch-academic";
import { fetchUserAgendas } from "@/lib/supabase/fetch-calendar";
import { fetchUserTasks } from "@/lib/supabase/fetch-tasks";

function isMissingActivityTable(error: { code?: string; message?: string }): boolean {
  return (
    error.code === "42P01" ||
    error.code === "PGRST205" ||
    Boolean(error.message?.includes("riwayat_aktivitas"))
  );
}

export async function fetchUserActivityLogs(
  supabase: SupabaseClient,
  userId: string,
  limit = 100
): Promise<ActivityLogEntry[]> {
  try {
    const { data, error } = await supabase
      .from("riwayat_aktivitas")
      .select("aktivitas_id, aksi, entitas_jenis, entitas_id, ringkasan, dibuat_pada")
      .eq("user_id", userId)
      .order("dibuat_pada", { ascending: false })
      .limit(limit);

    if (error) {
      if (!isMissingActivityTable(error)) {
        console.error("Gagal memuat riwayat_aktivitas:", error);
      }
      return [];
    }

    return ((data ?? []) as Array<Record<string, unknown>>).map((row) => ({
      id: String(row.aktivitas_id),
      aksi: String(row.aksi),
      entitasJenis: String(row.entitas_jenis),
      entitasId: row.entitas_id ? String(row.entitas_id) : null,
      ringkasan: String(row.ringkasan ?? ""),
      dibuatPada: String(row.dibuat_pada ?? ""),
    }));
  } catch (error: unknown) {
    console.error("Error saat memuat riwayat_aktivitas:", error);
    return [];
  }
}

async function fetchSafeExportDocuments(
  supabase: SupabaseClient,
  userId: string
): Promise<ExportDocumentRecord[]> {
  let { data, error } = await supabase
    .from("dokumen")
    .select(
      "dokumen_id, nama_file, kategori, status_proses, jumlah_halaman, versi, ringkasan, diarsipkan, dibuat_pada"
    )
    .eq("user_id", userId)
    .order("dibuat_pada", { ascending: false });

  if (error && (error.code === "42703" || error.code === "PGRST204")) {
    const fallback = await supabase
      .from("dokumen")
      .select(
        "dokumen_id, nama_file, status_proses, jumlah_halaman, ringkasan, dibuat_pada"
      )
      .eq("user_id", userId)
      .order("dibuat_pada", { ascending: false });
    data = fallback.data as typeof data;
    error = fallback.error;
  }

  if (error) {
    console.error("Gagal memuat dokumen untuk ekspor:", error);
    return [];
  }

  return ((data ?? []) as Array<Record<string, unknown>>).map((row) => ({
    id: String(row.dokumen_id),
    namaFile: String(row.nama_file),
    kategori: typeof row.kategori === "string" ? row.kategori : "materi",
    statusProses: String(row.status_proses ?? "PENDING"),
    jumlahHalaman:
      typeof row.jumlah_halaman === "number" ? row.jumlah_halaman : null,
    versi: typeof row.versi === "number" ? row.versi : 1,
    ringkasan: typeof row.ringkasan === "string" ? row.ringkasan : null,
    diarsipkan: row.diarsipkan === true,
    dibuatPada: row.dibuat_pada ? String(row.dibuat_pada) : null,
  }));
}

export async function fetchPortableExportBundle(
  supabase: SupabaseClient,
  user: { id: string; email: string; displayName: string }
): Promise<PortableExportBundle> {
  const [tasks, academicData, agendas, documents, activities] = await Promise.all([
    fetchUserTasks(supabase, user.id),
    fetchUserAcademicData(supabase, user.id),
    fetchUserAgendas(supabase, user.id),
    fetchSafeExportDocuments(supabase, user.id),
    fetchUserActivityLogs(supabase, user.id),
  ]);

  return {
    exportedAt: new Date().toISOString(),
    app: "PahaMIn",
    user: {
      email: user.email,
      displayName: user.displayName,
    },
    semesters: academicData.semesters.map((s) => ({
      id: s.id,
      nama: s.nama,
      tanggalMulai: s.tanggalMulai,
      tanggalSelesai: s.tanggalSelesai,
      aktif: s.aktif,
    })),
    courses: academicData.courses.map((c) => ({
      id: c.id,
      semesterId: c.semesterId,
      kode: c.kode,
      nama: c.nama,
    })),
    tasks: tasks.map((t) => ({
      id: t.id,
      judul: t.judul,
      kuadran: getTaskQuadrant(t),
      status: t.status,
      selesai: t.selesai,
      tenggat: t.tenggat ?? null,
      estimasiMenit: t.estimasiMenit ?? null,
      aturanUlang: t.aturanUlang ? `${t.aturanUlang.frekuensi} (x${t.aturanUlang.interval})` : null,
      prasyaratTugasId: t.prasyaratTugasId ?? null,
      matkulId: t.matkulId ?? null,
    })),
    agendas,
    documents,
    activities,
  };
}
