import type { Metadata } from "next";
import { redirect } from "next/navigation";
import type { SidebarDocumentItem } from "@/components/layout/app-sidebar";
import { ChatSettingsView } from "@/components/pengaturan/chat-settings-view";
import type { DocumentStatus } from "@/lib/ai/client";
import { DOCS_PAGE_SIZE } from "@/lib/stores/ruang-paham-store";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Pengaturan Chat",
};

export default async function ChatSettingsPage() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return (
      <ChatSettingsView
        userEmail="mahasiswa@pahamin.id"
        displayName="Mahasiswa PahaMIn"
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

  const { data: docs, error: docsError } = await supabase
    .from("dokumen")
    .select("dokumen_id, nama_file, status_proses, lokasi_file")
    .eq("user_id", user.id)
    .order("dibuat_pada", { ascending: false })
    .range(0, DOCS_PAGE_SIZE - 1);

  if (docsError) {
    console.error("Gagal memuat daftar dokumen di Pengaturan Chat:", docsError);
  }

  const toDocumentStatus = (value: unknown): DocumentStatus => {
    if (
      value === "PENDING" ||
      value === "PROCESSING" ||
      value === "READY" ||
      value === "FAILED"
    ) {
      return value;
    }
    return "READY";
  };

  const initialDocuments: SidebarDocumentItem[] = (docs ?? []).map((row) => ({
    id: String(row.dokumen_id),
    title: String(row.nama_file),
    status: toDocumentStatus(row.status_proses),
    storagePath: row.lokasi_file ? String(row.lokasi_file) : undefined,
  }));

  return (
    <ChatSettingsView
      userEmail={user.email ?? ""}
      displayName={metadataName}
      initialDocuments={initialDocuments}
    />
  );
}
