import {
  explanationModeSchema,
  type ExplanationMode,
} from "@/lib/schemas/ruang-paham";
import { createClient } from "@/lib/supabase/client";

export function parseChatStylePreference(raw: unknown): ExplanationMode {
  if (!raw || typeof raw !== "object") {
    return "santai";
  }
  const value = (raw as Record<string, unknown>).chatStyle;
  const parsed = explanationModeSchema.safeParse(value);
  return parsed.success ? parsed.data : "santai";
}

export const DEFAULT_REMINDER_DAYS = 2;

export function parseCloudConsentAt(raw: unknown): string | null {
  if (!raw || typeof raw !== "object") {
    return null;
  }
  const value = (raw as Record<string, unknown>).persetujuanCloudAiPada;
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

export function parseReminderThresholdDays(raw: unknown): number {
  if (!raw || typeof raw !== "object") {
    return DEFAULT_REMINDER_DAYS;
  }
  const candidate = (raw as Record<string, unknown>).ambangPengingatHari;
  if (typeof candidate !== "number" && typeof candidate !== "string") {
    return DEFAULT_REMINDER_DAYS;
  }
  if (typeof candidate === "string" && !candidate.trim()) {
    return DEFAULT_REMINDER_DAYS;
  }
  const parsed = Number(candidate);
  if (!Number.isFinite(parsed)) {
    return DEFAULT_REMINDER_DAYS;
  }
  return Math.min(7, Math.max(1, Math.trunc(parsed)));
}

export async function persistPreferencePatch(
  userId: string,
  patch: Record<string, unknown>
): Promise<boolean> {
  if (
    !userId ||
    userId === "demo-user" ||
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return true;
  }

  try {
    const supabase = createClient();
    const { data: row, error: fetchError } = await supabase
      .from("profil_pengguna")
      .select("preferensi")
      .eq("user_id", userId)
      .maybeSingle();

    if (fetchError) {
      console.error("gagal membaca preferensi pengguna", fetchError);
      return false;
    }

    const current =
      row?.preferensi && typeof row.preferensi === "object"
        ? (row.preferensi as Record<string, unknown>)
        : {};
    const merged = { ...current, ...patch };

    const { error: updateError } = await supabase
      .from("profil_pengguna")
      .update({ preferensi: merged })
      .eq("user_id", userId);

    if (updateError) {
      console.error("gagal memperbarui preferensi pengguna", updateError);
      return false;
    }
    return true;
  } catch (error: unknown) {
    console.error("error saat menyinkronkan preferensi", error);
    return false;
  }
}
