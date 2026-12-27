import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { AgendaItem, AgendaKind } from "@/lib/schemas/calendar";

const VALID_KINDS = new Set<string>(["kuliah", "uts", "uas", "kegiatan"]);

function isMissingCalendarRelation(error: { code?: string; message?: string }): boolean {
  return (
    error.code === "42P01" ||
    error.code === "PGRST205" ||
    Boolean(error.message?.includes("agenda_akademik"))
  );
}

export function mapAgendaRows(rows: Array<Record<string, unknown>>): AgendaItem[] {
  return rows.map((row) => {
    const rawKind = typeof row.jenis === "string" ? row.jenis : "kegiatan";
    return {
      id: String(row.agenda_id),
      matkulId: row.matkul_id ? String(row.matkul_id) : null,
      judul: String(row.judul),
      jenis: (VALID_KINDS.has(rawKind) ? rawKind : "kegiatan") as AgendaKind,
      mulaiPada: String(row.mulai_pada),
      selesaiPada: String(row.selesai_pada),
    };
  });
}

export async function fetchUserAgendas(
  supabase: SupabaseClient,
  userId: string
): Promise<AgendaItem[]> {
  try {
    const { data, error } = await supabase
      .from("agenda_akademik")
      .select("agenda_id, matkul_id, judul, jenis, mulai_pada, selesai_pada")
      .eq("user_id", userId)
      .order("mulai_pada", { ascending: true });

    if (error) {
      if (!isMissingCalendarRelation(error)) {
        console.error("Gagal memuat agenda_akademik:", error);
      }
      return [];
    }

    return mapAgendaRows((data ?? []) as Array<Record<string, unknown>>);
  } catch (error: unknown) {
    console.error("Error saat memuat agenda_akademik:", error);
    return [];
  }
}
