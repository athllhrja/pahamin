"use client";

import { useEffect } from "react";
import type { MatrixTaskItem } from "@/lib/schemas/matrix";
import { useMatrixStore } from "@/lib/stores/matrix-store";
import { createClient } from "@/lib/supabase/client";

function parseRealtimeTask(raw: unknown): MatrixTaskItem | null {
  if (typeof raw !== "object" || raw === null) {
    return null;
  }
  const row = raw as Record<string, unknown>;
  if (!row.tugas_id || !row.judul) {
    return null;
  }
  return {
    id: String(row.tugas_id),
    judul: String(row.judul),
    mendesak: Boolean(row.mendesak),
    penting: Boolean(row.penting),
    selesai: Boolean(row.selesai),
    posisi: typeof row.posisi === "number" ? row.posisi : 0,
    tenggat: typeof row.tenggat === "string" ? row.tenggat : null,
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
