import { createClient } from "@/lib/supabase/client";

export type ActivityEntityKind =
  | "tugas"
  | "dokumen"
  | "semester"
  | "mata_kuliah"
  | "agenda";

export interface ActivityLogEntry {
  id: string;
  aksi: string;
  entitasJenis: string;
  entitasId: string | null;
  ringkasan: string;
  dibuatPada: string;
}

function isMissingActivityTable(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return (
    error.code === "42P01" ||
    error.code === "PGRST205" ||
    Boolean(error.message?.includes("riwayat_aktivitas"))
  );
}

export async function logUserActivity(params: {
  userId?: string | null;
  aksi: string;
  entitasJenis: ActivityEntityKind;
  entitasId?: string | null;
  ringkasan: string;
}): Promise<void> {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    params.userId === "demo-user"
  ) {
    return;
  }

  const trimmedSummary = params.ringkasan.trim().slice(0, 255);
  if (!trimmedSummary) return;

  try {
    const supabase = createClient();
    let uid = params.userId ?? null;
    if (!uid) {
      const { data } = await supabase.auth.getUser();
      uid = data?.user?.id ?? null;
    }
    if (!uid || uid === "demo-user") return;

    const insertResult = await supabase.from("riwayat_aktivitas").insert({
      user_id: uid,
      aksi: params.aksi.slice(0, 40),
      entitas_jenis: params.entitasJenis,
      entitas_id: params.entitasId ?? null,
      ringkasan: trimmedSummary,
    });
    const error = insertResult?.error ?? null;
    if (error && !isMissingActivityTable(error)) {
      console.error("gagal mencatat riwayat aktivitas", error);
    }
  } catch (error: unknown) {
    console.error("error mencatat aktivitas", error);
  }
}
