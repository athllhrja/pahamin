import type { Metadata } from "next";
import { redirect } from "next/navigation";
import type { SidebarDocumentItem } from "@/components/layout/app-sidebar";
import { MatrixView } from "@/components/matrix/matrix-view";
import { normalizeDocumentStatus, parseSavedSummary } from "@/lib/ai/client";
import { DOCS_PAGE_SIZE } from "@/lib/stores/ruang-paham-store";
import { fetchUserTasks } from "@/lib/supabase/fetch-tasks";
import { createClient } from "@/lib/supabase/server";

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

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const metadataName =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : typeof user.user_metadata?.username === "string"
        ? user.user_metadata.username
        : (user.email?.split("@")[0] ?? "Mahasiswa");

  const [initialTasks, docsResult] = await Promise.all([
    fetchUserTasks(supabase, user.id),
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

  return (
    <MatrixView
      userId={user.id}
      userEmail={user.email ?? ""}
      displayName={metadataName}
      initialTasks={initialTasks}
      initialDocuments={initialDocuments}
    />
  );
}
