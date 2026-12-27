"use client";

import { useEffect } from "react";
import {
  parseRecurrenceRule,
  type MatrixTaskItem,
  type TaskStatus,
} from "@/lib/schemas/matrix";
import { useMatrixStore } from "@/lib/stores/matrix-store";
import { createClient } from "@/lib/supabase/client";

function parseRealtimeStatus(raw: unknown, selesai: boolean): TaskStatus {
  if (raw === "TODO" || raw === "IN_PROGRESS" || raw === "DONE" || raw === "ARCHIVED") {
    return raw;
  }
  return selesai ? "DONE" : "TODO";
}

function parseRealtimeTask(raw: unknown): MatrixTaskItem | null {
  if (typeof raw !== "object" || raw === null) {
    return null;
  }
  const row = raw as Record<string, unknown>;
  if (!row.tugas_id || !row.judul) {
    return null;
  }
  const selesai = Boolean(row.selesai);
  const status = parseRealtimeStatus(row.status_tugas, selesai);
  return {
    id: String(row.tugas_id),
    judul: String(row.judul),
    mendesak: Boolean(row.mendesak),
    penting: Boolean(row.penting),
    selesai: status === "DONE" || selesai,
    posisi: typeof row.posisi === "number" ? row.posisi : 0,
    tenggat: typeof row.tenggat === "string" ? row.tenggat : null,
    diperbaruiPada:
      typeof row.diperbarui_pada === "string" ? row.diperbarui_pada : null,
    status,
    selesaiPada: typeof row.selesai_pada === "string" ? row.selesai_pada : null,
    matkulId: row.matkul_id ? String(row.matkul_id) : null,
    prasyaratTugasId: row.prasyarat_tugas_id ? String(row.prasyarat_tugas_id) : null,
    estimasiMenit: typeof row.estimasi_menit === "number" ? row.estimasi_menit : null,
    aturanUlang: parseRecurrenceRule(row.aturan_ulang),
  };
}

export function useMatrixRealtime(userId: string) {
  const applyRealtimeUpsert = useMatrixStore(
    (state) => state.applyRealtimeUpsert
  );
  const applyRealtimeDelete = useMatrixStore(
    (state) => state.applyRealtimeDelete
  );

  useEffect(() => {
    if (
      !userId ||
      userId === "demo-user" ||
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    ) {
      return;
    }

    const supabase = createClient();
    const channel = supabase
      .channel(`matrix-tugas-${userId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "tugas",
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          if (payload.eventType === "DELETE") {
            const oldRow = payload.old as Record<string, unknown>;
            if (oldRow?.tugas_id) {
              applyRealtimeDelete(String(oldRow.tugas_id));
            }
            return;
          }
          const parsed = parseRealtimeTask(payload.new);
          if (parsed) {
            applyRealtimeUpsert(parsed);
          }
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [userId, applyRealtimeUpsert, applyRealtimeDelete]);
}
