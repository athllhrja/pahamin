import type { Metadata } from "next";
import { redirect } from "next/navigation";
import type { SidebarDocumentItem } from "@/components/layout/app-sidebar";
import { RuangPahamView } from "@/components/ruang-paham/ruang-paham-view";
import { normalizeDocumentStatus, parseSavedSummary } from "@/lib/ai/client";
import { mapChatRows } from "@/lib/ai/ruang-paham-actions";
import { fetchServerAiMode } from "@/lib/ai/server-limits";
import { parseChatStylePreference, parseCloudConsentAt } from "@/lib/profile/preference-sync";
import type { DocumentCategory } from "@/lib/schemas/academic";
import {
  DOCS_PAGE_SIZE,
  MESSAGES_PAGE_SIZE,
  type ChatMessageItem,
} from "@/lib/stores/ruang-paham-store";
import { fetchUserAcademicData } from "@/lib/supabase/fetch-academic";
import { fetchUserTasks } from "@/lib/supabase/fetch-tasks";
import { getAuthenticatedServerUser } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Ruang Paham",
};

function parseDocCategory(raw: unknown): DocumentCategory {
  if (raw === "silabus" || raw === "materi" || raw === "referensi" || raw === "tugas") {
    return raw;
  }
  return "materi";
}

interface RuangPahamPageProps {
  searchParams?: Promise<{ doc?: string; new?: string }>;
}

export default async function RuangPahamPage({ searchParams }: RuangPahamPageProps) {
  const resolvedParams = searchParams ? await searchParams : undefined;
  const requestedDocId = resolvedParams?.doc?.trim() || null;
  const isNewSessionRequested = !requestedDocId && resolvedParams?.new === "1";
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
        initialSessionNew={isNewSessionRequested}
      />
    );
  }

  const { supabase, user } = await getAuthenticatedServerUser();

  if (!user) {
    redirect("/login");
  }

  const [sessionResult, initialDocsQuery, initialTasks, academicData, profileResult] = await Promise.all([
    supabase.auth.getSession(),
    supabase
      .from("dokumen")
      .select(
        "dokumen_id, nama_file, status_proses, lokasi_file, jumlah_halaman, kode_error, ringkasan, ringkasan_dibuat_pada, kategori, matkul_id, diarsipkan, versi"
      )
      .eq("user_id", user.id)
      .order("dibuat_pada", { ascending: false })
      .range(0, DOCS_PAGE_SIZE - 1),
    fetchUserTasks(supabase, user.id),
    fetchUserAcademicData(supabase, user.id),
    supabase.from("profil_pengguna").select("preferensi").eq("user_id", user.id).maybeSingle(),
  ]);

  let docsResult = initialDocsQuery;
  if (
    docsResult.error &&
    (docsResult.error.code === "42703" || docsResult.error.code === "PGRST204")
  ) {
    docsResult = (await supabase
      .from("dokumen")
      .select(
        "dokumen_id, nama_file, status_proses, lokasi_file, jumlah_halaman, kode_error, ringkasan, ringkasan_dibuat_pada, kategori, matkul_id, diarsipkan"
      )
      .eq("user_id", user.id)
      .order("dibuat_pada", { ascending: false })
      .range(0, DOCS_PAGE_SIZE - 1)) as unknown as typeof initialDocsQuery;
  }

  const initialAiMode = await fetchServerAiMode(sessionResult.data.session?.access_token);
  const initialChatStyle = parseChatStylePreference(profileResult.data?.preferensi);
  const initialCloudConsentAt = parseCloudConsentAt(profileResult.data?.preferensi);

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
      category: parseDocCategory(row.kategori),
      matkulId: row.matkul_id ? String(row.matkul_id) : null,
      archived: row.diarsipkan === true,
      versi: typeof row.versi === "number" ? row.versi : 1,
    })
  );

  const selectedDoc = isNewSessionRequested
    ? undefined
    : requestedDocId
      ? initialDocuments.find((doc) => doc.id === requestedDocId) ?? initialDocuments[0]
      : initialDocuments[0];

  let initialMessages: ChatMessageItem[] = [];
  if (selectedDoc) {
    let chatRes = await supabase
      .from("pesan_chat")
      .select("pesan_id, peran, isi, sumber, versi_dokumen")
      .eq("dokumen_id", selectedDoc.id)
      .order("urutan", { ascending: false })
      .range(0, MESSAGES_PAGE_SIZE - 1);

    if (chatRes.error && (chatRes.error.code === "42703" || chatRes.error.code === "PGRST204")) {
      chatRes = (await supabase
        .from("pesan_chat")
        .select("pesan_id, peran, isi, sumber")
        .eq("dokumen_id", selectedDoc.id)
        .order("urutan", { ascending: false })
        .range(0, MESSAGES_PAGE_SIZE - 1)) as unknown as typeof chatRes;
    }

    if (chatRes.error) {
      console.error("gagal memuat riwayat chat awal", chatRes.error);
    } else if (chatRes.data) {
      initialMessages = mapChatRows([...chatRes.data].reverse());
    }
  }

  return (
    <RuangPahamView
      userId={user.id}
      userEmail={user.email}
      displayName={user.displayName}
      initialDocuments={initialDocuments}
      initialMessages={initialMessages}
      initialTasks={initialTasks}
      initialSemesters={academicData.semesters}
      initialCourses={academicData.courses}
      initialSelectedDocId={requestedDocId}
      initialSessionNew={isNewSessionRequested}
      hasMoreDocuments={initialDocuments.length === DOCS_PAGE_SIZE}
      initialChatStyle={initialChatStyle}
      initialAiMode={initialAiMode}
      initialCloudConsentAt={initialCloudConsentAt}
    />
  );
}
