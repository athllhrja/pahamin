import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  loginAdmin,
  logoutAdmin,
  updateMaintenanceSettings,
} from "@/app/admin/actions";
import { clearAdminLoginFailures } from "@/lib/admin/rate-limit";

const mockCookieGet = vi.fn();
const mockCookieSet = vi.fn();
const mockRedirect = vi.fn();
const mockSignOut = vi.fn();
const mockCreateAdminClient = vi.fn();
const mockRpc = vi.fn();
const mockClearMaintenanceCache = vi.fn();

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: mockCookieGet,
    set: mockCookieSet,
  }),
  headers: async () => new Headers({ "x-forwarded-for": "203.0.113.55" }),
}));

vi.mock("next/navigation", () => ({
  redirect: (...args: unknown[]) => mockRedirect(...args),
  RedirectType: { replace: "replace" },
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/lib/admin/maintenance", () => ({
  clearMaintenanceCache: () => mockClearMaintenanceCache(),
}));

vi.mock("@/lib/supabase/admin", () => ({
  ADMIN_COOKIE: "pahamin-admin",
  createAdminClient: (token?: string) => mockCreateAdminClient(token),
  getAdminClient: async () => ({ rpc: mockRpc }),
}));

describe("admin actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockCreateAdminClient.mockReturnValue({
      auth: {
        signOut: mockSignOut,
      },
    });
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key";
  });

  it("logoutAdmin memanggil auth.signOut local dengan token admin dan menghapus cookie", async () => {
    mockCookieGet.mockImplementation((name: string) =>
      name === "pahamin-admin" ? { value: "admin-jwt-token" } : undefined
    );
    mockSignOut.mockResolvedValueOnce({ error: null });

    await logoutAdmin();

    expect(mockCreateAdminClient).toHaveBeenCalledWith("admin-jwt-token");
    expect(mockSignOut).toHaveBeenCalledWith({ scope: "local" });
    expect(mockCookieSet).toHaveBeenCalledWith("pahamin-admin", "", {
      path: "/",
      maxAge: 0,
    });
    expect(mockRedirect).toHaveBeenCalledWith("/", "replace");
  });

  it("loginAdmin memblokir IP setelah 5 kali percobaan gagal dan updateMaintenanceSettings membersihkan cache", async () => {
    clearAdminLoginFailures("203.0.113.55");
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("PAHAMIN_ADMIN_DEMO_PASSWORD", "rahasia-kuat");
    vi.stubEnv("PAHAMIN_ADMIN_EMAIL", "");

    for (let i = 0; i < 5; i += 1) {
      const form = new FormData();
      form.set("password", "salah");
      expect(await loginAdmin(form)).toBe("Password admin salah.");
    }

    const blockedForm = new FormData();
    blockedForm.set("password", "rahasia-kuat");
    expect(await loginAdmin(blockedForm)).toContain("Terlalu banyak percobaan gagal");
    clearAdminLoginFailures("203.0.113.55");
    vi.unstubAllEnvs();

    expect(
      await updateMaintenanceSettings({ aktif: true, pesan: "   " })
    ).toContain("wajib diisi");

    mockRpc.mockResolvedValueOnce({ error: null });
    expect(
      await updateMaintenanceSettings({
        aktif: true,
        pesan: "Pemeliharaan singkat",
      })
    ).toBeNull();
    expect(mockRpc).toHaveBeenCalledWith("ubah_maintenance_admin", {
      p_aktif: true,
      p_pesan: "Pemeliharaan singkat",
    });
    expect(mockClearMaintenanceCache).toHaveBeenCalledTimes(1);
  });
});
