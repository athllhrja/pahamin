import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import {
  parseRecurrenceRule,
  type MatrixTaskItem,
  type TaskStatus,
} from "@/lib/schemas/matrix";

function isMissingColumnOrRelation(error: {
  code?: string;
  message?: string;
}): boolean {
  return (
    error.code === "42703" ||
    error.code === "42P01" ||
    error.code === "PGRST204" ||
    error.code === "PGRST205" ||
    Boolean(error.message?.includes("tenggat")) ||
    Boolean(error.message?.includes("status_tugas")) ||
    Boolean(error.message?.includes("matkul_id")) ||
    Boolean(error.message?.includes("prasyarat_tugas_id")) ||
    Boolean(error.message?.includes("estimasi_menit")) ||
    Boolean(error.message?.includes("aturan_ulang")) ||
    Boolean(error.message?.includes("tugas_dokumen"))
  );
}

function parseTaskStatus(raw: unknown, selesai: boolean): TaskStatus {
  if (raw === "TODO" || raw === "IN_PROGRESS" || raw === "DONE" || raw === "ARCHIVED") {
    return raw;
  }
  return selesai ? "DONE" : "TODO";
}

function mapTaskRows(
  rows: Array<Record<string, unknown>>,
  linksByTask: Map<string, string[]> = new Map()
): MatrixTaskItem[] {
  return rows.map((row, idx) => {
    const id = String(row.tugas_id);
    const selesai = Boolean(row.selesai);
    const status = parseTaskStatus(row.status_tugas, selesai);
    return {
      id,
      judul: String(row.judul),
      mendesak: Boolean(row.mendesak),
      penting: Boolean(row.penting),
      selesai: status === "DONE" || selesai,
      posisi: typeof row.posisi === "number" ? row.posisi : idx,
      tenggat: typeof row.tenggat === "string" ? row.tenggat : null,
      diperbaruiPada:
        typeof row.diperbarui_pada === "string" ? row.diperbarui_pada : null,
      status,
      selesaiPada:
        typeof row.selesai_pada === "string" ? row.selesai_pada : null,
      matkulId: row.matkul_id ? String(row.matkul_id) : null,
      linkedDocIds: linksByTask.get(id) ?? [],
      prasyaratTugasId: row.prasyarat_tugas_id ? String(row.prasyarat_tugas_id) : null,
      estimasiMenit: typeof row.estimasi_menit === "number" ? row.estimasi_menit : null,
      aturanUlang: parseRecurrenceRule(row.aturan_ulang),
    };
  });
}

export async function fetchUserTasks(
  supabase: SupabaseClient,
  userId: string
): Promise<MatrixTaskItem[]> {
  try {
    const [fullRes, linksRes] = await Promise.all([
      supabase
        .from("tugas")
        .select(
          "tugas_id, judul, mendesak, penting, selesai, posisi, tenggat, diperbarui_pada, status_tugas, selesai_pada, matkul_id, prasyarat_tugas_id, estimasi_menit, aturan_ulang"
        )
        .eq("user_id", userId)
        .order("posisi", { ascending: true }),
      supabase.from("tugas_dokumen").select("tugas_id, dokumen_id"),
    ]);

    const linksByTask = new Map<string, string[]>();
    if (!linksRes.error && Array.isArray(linksRes.data)) {
      for (const link of linksRes.data as Array<Record<string, unknown>>) {
        const tid = String(link.tugas_id);
        const did = String(link.dokumen_id);
        const prev = linksByTask.get(tid) ?? [];
        prev.push(did);
        linksByTask.set(tid, prev);
      }
    }

    if (!fullRes.error) {
      return mapTaskRows(
        (fullRes.data ?? []) as Array<Record<string, unknown>>,
        linksByTask
      );
    }

    if (isMissingColumnOrRelation(fullRes.error)) {
      const p1Fallback = await supabase
        .from("tugas")
        .select(
          "tugas_id, judul, mendesak, penting, selesai, posisi, tenggat, diperbarui_pada, status_tugas, selesai_pada, matkul_id"
        )
        .eq("user_id", userId)
        .order("posisi", { ascending: true });
      if (!p1Fallback.error) {
        return mapTaskRows(
          (p1Fallback.data ?? []) as Array<Record<string, unknown>>,
          linksByTask
        );
      }

      const fallback = await supabase
        .from("tugas")
        .select("tugas_id, judul, mendesak, penting, selesai, posisi, diperbarui_pada")
        .eq("user_id", userId)
        .order("posisi", { ascending: true });

      if (!fallback.error) {
        return mapTaskRows(
          (fallback.data ?? []) as Array<Record<string, unknown>>,
          linksByTask
        );
      }

      console.error("Gagal memuat daftar tugas (fallback):", fallback.error);
      return [];
    }

    console.error("Gagal memuat daftar tugas:", fullRes.error);
    return [];
  } catch (error: unknown) {
    console.error("Error saat memuat daftar tugas:", error);
    return [];
  }
}
