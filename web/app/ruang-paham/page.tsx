import type { Metadata } from "next";
import { redirect } from "next/navigation";
import type { SidebarDocumentItem } from "@/components/layout/app-sidebar";
import { RuangPahamView } from "@/components/ruang-paham/ruang-paham-view";
import { normalizeDocumentStatus, parseSavedSummary } from "@/lib/ai/client";
import { mapChatRows } from "@/lib/ai/ruang-paham-actions";
import {
  DOCS_PAGE_SIZE,
  MESSAGES_PAGE_SIZE,
  type ChatMessageItem,
} from "@/lib/stores/ruang-paham-store";
import { fetchUserTasks } from "@/lib/supabase/fetch-tasks";
import { createClient } from "@/lib/supabase/server";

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
        initialTasks={[]}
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

  const [docsResult, initialTasks] = await Promise.all([
    supabase
      .from("dokumen")
      .select(
        "dokumen_id, nama_file, status_proses, lokasi_file, jumlah_halaman, kode_error, ringkasan, ringkasan_dibuat_pada"
      )
      .eq("user_id", user.id)
      .order("dibuat_pada", { ascending: false })
      .range(0, DOCS_PAGE_SIZE - 1),
    fetchUserTasks(supabase, user.id),
  ]);

  if (docsResult.error) {
    console.error("gagal memuat daftar dokumen", docsResult.error);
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

  let initialMessages: ChatMessageItem[] = [];
  if (initialDocuments.length > 0) {
    const { data: rows, error: chatError } = await supabase
      .from("pesan_chat")
      .select("pesan_id, peran, isi, sumber")
      .eq("dokumen_id", initialDocuments[0].id)
      .order("urutan", { ascending: false })
      .range(0, MESSAGES_PAGE_SIZE - 1);

    if (chatError) {
      console.error("gagal memuat riwayat chat awal", chatError);
    } else if (rows) {
      initialMessages = mapChatRows([...rows].reverse());
    }
  }

  return (
    <RuangPahamView
      userId={user.id}
      userEmail={user.email ?? ""}
      displayName={metadataName}
      initialDocuments={initialDocuments}
      initialMessages={initialMessages}
      initialTasks={initialTasks}
      hasMoreDocuments={initialDocuments.length === DOCS_PAGE_SIZE}
    />
  );
}
