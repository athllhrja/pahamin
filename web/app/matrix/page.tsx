import type { Metadata } from "next";
import { redirect } from "next/navigation";
import type { SidebarDocumentItem } from "@/components/layout/app-sidebar";
import { MatrixView } from "@/components/matrix/matrix-view";
import { normalizeDocumentStatus, parseSavedSummary } from "@/lib/ai/client";
import { toJakartaIsoDate } from "@/lib/schemas/calendar";
import { DOCS_PAGE_SIZE } from "@/lib/stores/ruang-paham-store";
import { fetchUserAcademicData } from "@/lib/supabase/fetch-academic";
import { fetchUserAgendas } from "@/lib/supabase/fetch-calendar";
import { fetchUserTasks } from "@/lib/supabase/fetch-tasks";
import { getAuthenticatedServerUser } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Matriks Tugas",
};

export default async function MatrixPage() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return (
      <MatrixView
        userId="demo-user"
        userEmail="mahasiswa@pahamin.id"
        displayName="Mahasiswa PahaMIn"
        initialTasks={[]}
        initialDocuments={[]}
      />
    );
  }

  const { supabase, user } = await getAuthenticatedServerUser();

  if (!user) {
    redirect("/login");
  }

  const [initialTasks, academicData, initialAgendas, docsResult] = await Promise.all([
    fetchUserTasks(supabase, user.id),
    fetchUserAcademicData(supabase, user.id),
    fetchUserAgendas(supabase, user.id),
    supabase
      .from("dokumen")
      .select(
        "dokumen_id, nama_file, status_proses, lokasi_file, jumlah_halaman, kode_error, ringkasan, ringkasan_dibuat_pada"
      )
      .eq("user_id", user.id)
      .order("dibuat_pada", { ascending: false })
      .range(0, DOCS_PAGE_SIZE - 1),
  ]);

  if (docsResult.error) {
    console.error("gagal memuat daftar dokumen di Matrix", docsResult.error);
  }

  const initialDocuments: SidebarDocumentItem[] = (docsResult.data ?? []).map(
    (row) => ({
      id: String(row.dokumen_id),
      title: String(row.nama_file),
      status: normalizeDocumentStatus(row.status_proses),
      storagePath: row.lokasi_file ? String(row.lokasi_file) : undefined,
      pageCount:
        typeof row.jumlah_halaman === "number" ? row.jumlah_halaman : null,
      errorCode: typeof row.kode_error === "string" ? row.kode_error : null,
      summary: parseSavedSummary(row.ringkasan, row.ringkasan_dibuat_pada),
    })
  );

  const courseNameMap = new Map(
    academicData.courses.map((course) => [course.id, course.nama])
  );
  const initialExams = initialAgendas
    .filter((agenda) => agenda.jenis === "uts" || agenda.jenis === "uas")
    .map((agenda) => ({
      title: agenda.judul,
      date: toJakartaIsoDate(agenda.mulaiPada) ?? agenda.mulaiPada.slice(0, 10),
      courseName: agenda.matkulId
        ? courseNameMap.get(agenda.matkulId) ?? null
        : null,
    }));

  return (
    <MatrixView
      userId={user.id}
      userEmail={user.email}
      displayName={user.displayName}
      initialTasks={initialTasks}
      initialDocuments={initialDocuments}
      initialSemesters={academicData.semesters}
      initialCourses={academicData.courses}
      initialExams={initialExams}
    />
  );
}
