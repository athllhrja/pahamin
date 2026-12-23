import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { fetchUserTasks } from "@/lib/supabase/fetch-tasks";
import { RuangPahamView } from "@/components/ruang-paham/ruang-paham-view";
import type { SidebarDocumentItem } from "@/components/layout/app-sidebar";
import type { ChatMessageItem } from "@/components/ruang-paham/chat-workspace";
import { normalizeDocumentStatus, parseSavedSummary } from "@/lib/ai/client";
import { mapChatRows } from "@/lib/ai/ruang-paham-actions";

export const metadata: Metadata = {
  title: "Ruang Paham",
};

export default async function RuangPahamPage() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return (
      <RuangPahamView
        userId="demo-user"
        userEmail="mahasiswa@pahamin.id"
        displayName="Mahasiswa PahaMIn"
        initialDocuments={[]}
        initialMessages={[]}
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

  let initialDocuments: SidebarDocumentItem[] = [];
  const { data: docs, error: docsError } = await supabase
    .from("dokumen")
    .select(
      "dokumen_id, nama_file, status_proses, jumlah_halaman, kode_error, ringkasan, ringkasan_dibuat_pada"
    )
    .eq("user_id", user.id)
    .order("dibuat_pada", { ascending: false });

  if (docsError) {
    console.error("gagal memuat daftar dokumen", docsError);
  }

  if (docs) {
    initialDocuments = docs.map((row) => ({
      id: String(row.dokumen_id),
      title: String(row.nama_file),
      status: normalizeDocumentStatus(row.status_proses),
      pageCount:
        typeof row.jumlah_halaman === "number" ? row.jumlah_halaman : null,
      errorCode: typeof row.kode_error === "string" ? row.kode_error : null,
      summary: parseSavedSummary(row.ringkasan, row.ringkasan_dibuat_pada),
    }));
  }

  let initialMessages: ChatMessageItem[] = [];
  if (initialDocuments.length > 0) {
    const { data: rows, error: chatError } = await supabase
      .from("pesan_chat")
      .select("pesan_id, peran, isi, sumber")
      .eq("dokumen_id", initialDocuments[0].id)
      .order("urutan", { ascending: true });

    if (chatError) {
      console.error("gagal memuat riwayat chat awal", chatError);
    } else if (rows) {
      initialMessages = mapChatRows(rows);
    }
  }

  return (
    <RuangPahamView
      userId={user.id}
      userEmail={user.email ?? ""}
      displayName={metadataName}
      initialDocuments={initialDocuments}
      initialMessages={initialMessages}
    />
  );
}
