import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { MatrixTaskItem } from "@/lib/schemas/matrix";

function isMissingTenggatColumn(error: {
  code?: string;
  message?: string;
}): boolean {
  return (
    error.code === "42703" ||
    error.code === "PGRST204" ||
    Boolean(error.message?.includes("tenggat"))
  );
}

function mapTaskRows(
  rows: Array<Record<string, unknown>>
): MatrixTaskItem[] {
  return rows.map((row, idx) => ({
    id: String(row.tugas_id),
    judul: String(row.judul),
    mendesak: Boolean(row.mendesak),
    penting: Boolean(row.penting),
    selesai: Boolean(row.selesai),
    posisi: typeof row.posisi === "number" ? row.posisi : idx,
    tenggat: typeof row.tenggat === "string" ? row.tenggat : null,
  }));
}

export async function fetchUserTasks(
  supabase: SupabaseClient,
  userId: string
): Promise<MatrixTaskItem[]> {
  try {
    const withDeadline = await supabase
      .from("tugas")
      .select("tugas_id, judul, mendesak, penting, selesai, posisi, tenggat")
      .eq("user_id", userId)
      .order("posisi", { ascending: true });

    if (!withDeadline.error) {
      return mapTaskRows(
        (withDeadline.data ?? []) as Array<Record<string, unknown>>
      );
    }

    if (isMissingTenggatColumn(withDeadline.error)) {
      const fallback = await supabase
        .from("tugas")
        .select("tugas_id, judul, mendesak, penting, selesai, posisi")
        .eq("user_id", userId)
        .order("posisi", { ascending: true });

      if (!fallback.error) {
        return mapTaskRows(
          (fallback.data ?? []) as Array<Record<string, unknown>>
        );
      }

      console.error("Gagal memuat daftar tugas (fallback):", fallback.error);
      return [];
    }

    console.error("Gagal memuat daftar tugas:", withDeadline.error);
    return [];
  } catch (error: unknown) {
    console.error("Error saat memuat daftar tugas:", error);
    return [];
  }
}
