import type { Metadata } from "next";
import { redirect } from "next/navigation";
import type { SidebarDocumentItem } from "@/components/layout/app-sidebar";
import { AcademicView } from "@/components/academic/academic-view";
import { normalizeDocumentStatus, parseSavedSummary } from "@/lib/ai/client";
import { DOCS_PAGE_SIZE } from "@/lib/stores/ruang-paham-store";
import { fetchUserAcademicData } from "@/lib/supabase/fetch-academic";
import { getAuthenticatedServerUser } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Semester & Mata Kuliah",
};

export default async function MataKuliahPage() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return (
      <AcademicView
        userId="demo-user"
        userEmail="mahasiswa@pahamin.id"
        displayName="Mahasiswa PahaMIn"
        initialSemesters={[]}
        initialCourses={[]}
        initialDocuments={[]}
      />
    );
  }

  const { supabase, user } = await getAuthenticatedServerUser();
  if (!user) {
    redirect("/login");
  }

  const [academicData, docsResult] = await Promise.all([
    fetchUserAcademicData(supabase, user.id),
    supabase
      .from("dokumen")
      .select(
        "dokumen_id, nama_file, status_proses, lokasi_file, jumlah_halaman, kode_error, ringkasan, ringkasan_dibuat_pada"
      )
      .eq("user_id", user.id)
      .order("dibuat_pada", { ascending: false })
      .range(0, DOCS_PAGE_SIZE - 1),
  ]);

  const initialDocuments: SidebarDocumentItem[] = (docsResult.data ?? []).map((row) => ({
    id: String(row.dokumen_id),
    title: String(row.nama_file),
    status: normalizeDocumentStatus(row.status_proses),
    storagePath: row.lokasi_file ? String(row.lokasi_file) : undefined,
    pageCount: typeof row.jumlah_halaman === "number" ? row.jumlah_halaman : null,
    errorCode: typeof row.kode_error === "string" ? row.kode_error : null,
    summary: parseSavedSummary(row.ringkasan, row.ringkasan_dibuat_pada),
  }));

  return (
    <AcademicView
      userId={user.id}
      userEmail={user.email}
      displayName={user.displayName}
      initialSemesters={academicData.semesters}
      initialCourses={academicData.courses}
      initialDocuments={initialDocuments}
    />
  );
}
