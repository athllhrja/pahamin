import type { Metadata } from "next";
import { redirect } from "next/navigation";
import type { SidebarDocumentItem } from "@/components/layout/app-sidebar";
import {
  MatrixView,
  type MatrixTaskItem,
} from "@/components/matrix/matrix-view";
import { DOCS_PAGE_SIZE } from "@/lib/stores/ruang-paham-store";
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

  const [tasksResult, docsResult] = await Promise.all([
    supabase
      .from("tugas")
      .select("tugas_id, judul, mendesak, penting, selesai, posisi")
      .eq("user_id", user.id)
      .order("posisi", { ascending: true }),
    supabase
      .from("dokumen")
      .select("dokumen_id, nama_file, status_proses, lokasi_file")
      .eq("user_id", user.id)
      .order("dibuat_pada", { ascending: false })
      .range(0, DOCS_PAGE_SIZE - 1),
  ]);

  if (tasksResult.error) {
    console.error("Gagal memuat daftar tugas:", tasksResult.error);
  }
  if (docsResult.error) {
    console.error("Gagal memuat daftar dokumen di Matrix:", docsResult.error);
  }

  const initialTasks: MatrixTaskItem[] = (tasksResult.data ?? []).map(
    (row, idx) => ({
      id: String(row.tugas_id),
      judul: String(row.judul),
      mendesak: Boolean(row.mendesak),
      penting: Boolean(row.penting),
      selesai: Boolean(row.selesai),
      posisi: typeof row.posisi === "number" ? row.posisi : idx,
    })
  );

  const initialDocuments: SidebarDocumentItem[] = (docsResult.data ?? []).map(
    (row) => ({
      id: String(row.dokumen_id),
      title: String(row.nama_file),
      status: String(row.status_proses),
      storagePath: row.lokasi_file ? String(row.lokasi_file) : undefined,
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
