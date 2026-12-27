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

const CACHE_TTL_MS = 10_000;

interface CachedMaintenance {
  value: AdminMaintenance;
  expiresAt: number;
}

const globalMaintenance = globalThis as unknown as {
  __pahaminMaintenanceCache?: CachedMaintenance | null;
};

export function clearMaintenanceCache(): void {
  globalMaintenance.__pahaminMaintenanceCache = null;
}

export async function getMaintenanceStatus(): Promise<AdminMaintenance> {
  if (demoPassword()) {
    return getDemoMaintenance();
  }

  const now = Date.now();
  const cached = globalMaintenance.__pahaminMaintenanceCache;
  if (cached && cached.expiresAt > now) {
    return cached.value;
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
    if (!parsed.success) {
      return FALLBACK_MAINTENANCE;
    }
    globalMaintenance.__pahaminMaintenanceCache = {
      value: parsed.data,
      expiresAt: now + CACHE_TTL_MS,
    };
    return parsed.data;
  } catch {
    return FALLBACK_MAINTENANCE;
  }
}
