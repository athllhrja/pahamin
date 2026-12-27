import "server-only";

import { demoPassword, getDemoMaintenance } from "@/lib/admin/demo";
import {
  adminMaintenanceSchema,
  type AdminMaintenance,
} from "@/lib/schemas/admin";

export const DEFAULT_MAINTENANCE_MESSAGE =
  "PahaMIn sedang dalam pemeliharaan terjadwal. Silakan coba beberapa saat lagi.";

export const FALLBACK_MAINTENANCE: AdminMaintenance = {
  aktif: false,
  pesan: DEFAULT_MAINTENANCE_MESSAGE,
};

export async function getMaintenanceStatus(): Promise<AdminMaintenance> {
  if (demoPassword()) {
    return getDemoMaintenance();
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!supabaseUrl || !supabaseAnonKey) {
    return FALLBACK_MAINTENANCE;
  }

  try {
    const response = await fetch(
      `${supabaseUrl.replace(/\/$/, "")}/rest/v1/rpc/status_maintenance`,
      {
        method: "POST",
        headers: {
          apikey: supabaseAnonKey,
          Authorization: `Bearer ${supabaseAnonKey}`,
          "Content-Type": "application/json",
        },
        body: "{}",
        cache: "no-store",
        signal: AbortSignal.timeout(3000),
      }
    );
    if (!response.ok) {
      return FALLBACK_MAINTENANCE;
    }
    const parsed = adminMaintenanceSchema.safeParse(await response.json());
    return parsed.success ? parsed.data : FALLBACK_MAINTENANCE;
  } catch {
    return FALLBACK_MAINTENANCE;
  }
}
