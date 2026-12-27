import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ActivityExportView } from "@/components/activity/activity-export-view";
import type { SidebarDocumentItem } from "@/components/layout/app-sidebar";
import { normalizeDocumentStatus, parseSavedSummary } from "@/lib/ai/client";
import type { PortableExportBundle } from "@/lib/activity/export-user-data";
import { DOCS_PAGE_SIZE } from "@/lib/stores/ruang-paham-store";
import { fetchPortableExportBundle } from "@/lib/supabase/fetch-export-data";
import { getAuthenticatedServerUser } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Riwayat & Ekspor",
};

export default async function RiwayatAktivitasPage() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    const demoBundle: PortableExportBundle = {
      exportedAt: new Date().toISOString(),
      app: "PahaMIn",
      user: {
        email: "mahasiswa@pahamin.id",
        displayName: "Mahasiswa PahaMIn",
      },
      semesters: [],
      courses: [],
      tasks: [],
      agendas: [],
      documents: [],
      activities: [],
    };
    return <ActivityExportView bundle={demoBundle} initialDocuments={[]} />;
  }

  const { supabase, user } = await getAuthenticatedServerUser();
  if (!user) {
    redirect("/login");
  }

  const [bundle, docsResult] = await Promise.all([
    fetchPortableExportBundle(supabase, {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
    }),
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

  return <ActivityExportView bundle={bundle} initialDocuments={initialDocuments} />;
}
