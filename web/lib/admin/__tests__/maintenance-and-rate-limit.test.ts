import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  FALLBACK_MAINTENANCE,
  clearMaintenanceCache,
  getMaintenanceStatus,
} from "@/lib/admin/maintenance";
import {
  clearAdminLoginFailures,
  isAdminLoginRateLimited,
  recordAdminLoginFailure,
  timingSafeSecretEqual,
} from "@/lib/admin/rate-limit";

describe("admin maintenance & rate limit helpers", () => {
  beforeEach(() => {
    vi.unstubAllEnvs();
    clearMaintenanceCache();
    clearAdminLoginFailures("198.51.100.1");
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("membandingkan secret dalam waktu konstan dan membatasi percobaan login gagal", () => {
    expect(timingSafeSecretEqual("rahasia123", "rahasia123")).toBe(true);
    expect(timingSafeSecretEqual("rahasia123", "lain")).toBe(false);

    const ip = "198.51.100.1";
    for (let i = 0; i < 4; i += 1) {
      recordAdminLoginFailure(ip);
      expect(isAdminLoginRateLimited(ip)).toBe(false);
    }
    recordAdminLoginFailure(ip);
    expect(isAdminLoginRateLimited(ip)).toBe(true);

    clearAdminLoginFailures(ip);
    expect(isAdminLoginRateLimited(ip)).toBe(false);
  });

  it("menggunakan cache singkat untuk status_maintenance dan memulihkan fallback saat RPC gagal", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("PAHAMIN_ADMIN_EMAIL", "admin@example.com");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon-key");

    const mockFetch = vi.fn().mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          aktif: true,
          pesan: "Sedang pemeliharaan.",
          diperbarui_pada: "2026-12-27T10:00:00Z",
        }),
        { status: 200 }
      )
    );
    vi.stubGlobal("fetch", mockFetch);

    const first = await getMaintenanceStatus();
    const second = await getMaintenanceStatus();

    expect(first.aktif).toBe(true);
    expect(second.aktif).toBe(true);
    expect(mockFetch).toHaveBeenCalledTimes(1);

    clearMaintenanceCache();
    mockFetch.mockResolvedValueOnce(new Response("error", { status: 500 }));
    const fallback = await getMaintenanceStatus();
    expect(fallback).toEqual(FALLBACK_MAINTENANCE);
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });
});
