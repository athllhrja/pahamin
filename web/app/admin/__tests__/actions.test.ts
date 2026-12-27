import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  establishAdminSessionFromLogin,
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

const mockServerGetUser = vi.fn();
const mockServerGetSession = vi.fn();
const mockServerSignOut = vi.fn();
const mockIsConfiguredAdminEmail = vi.fn();
const mockVerifyAdminToken = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: {
      getUser: (...args: unknown[]) => mockServerGetUser(...args),
      getSession: (...args: unknown[]) => mockServerGetSession(...args),
      signOut: (...args: unknown[]) => mockServerSignOut(...args),
    },
  }),
}));

vi.mock("@/lib/supabase/admin", () => ({
  ADMIN_COOKIE: "pahamin-admin",
  ADMIN_COOKIE_OPTIONS: {
    httpOnly: true,
    secure: false,
    sameSite: "strict",
    path: "/",
  },
  isConfiguredAdminEmail: (email?: string | null) =>
    mockIsConfiguredAdminEmail(email),
  verifyAdminToken: (token: string) => mockVerifyAdminToken(token),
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
    mockServerSignOut.mockResolvedValue({ error: null });
    mockServerGetUser.mockResolvedValue({ data: { user: null } });
    mockServerGetSession.mockResolvedValue({ data: { session: null } });
    mockIsConfiguredAdminEmail.mockReturnValue(false);
    mockVerifyAdminToken.mockResolvedValue(null);
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key";
  });

  it("establishAdminSessionFromLogin mengembalikan false jika user bukan admin", async () => {
    vi.stubEnv("PAHAMIN_ADMIN_EMAIL", "adminpahamin@gmail.com");
    mockServerGetUser.mockResolvedValueOnce({
      data: { user: { id: "user-1", email: "mhs@example.com" } },
    });
    mockIsConfiguredAdminEmail.mockReturnValueOnce(false);

    const result = await establishAdminSessionFromLogin();
    vi.unstubAllEnvs();

    expect(result).toBe(false);
    expect(mockIsConfiguredAdminEmail).toHaveBeenCalledWith("mhs@example.com");
    expect(mockVerifyAdminToken).not.toHaveBeenCalled();
  });

  it("establishAdminSessionFromLogin menyetel cookie admin saat email dan token terverifikasi", async () => {
    vi.stubEnv("PAHAMIN_ADMIN_EMAIL", "adminpahamin@gmail.com");
    mockServerGetUser.mockResolvedValueOnce({
      data: { user: { id: "admin-1", email: "adminpahamin@gmail.com" } },
    });
    mockIsConfiguredAdminEmail.mockReturnValueOnce(true);
    mockServerGetSession.mockResolvedValueOnce({
      data: { session: { access_token: "admin-access-token", expires_in: 3600 } },
    });
    mockVerifyAdminToken.mockResolvedValueOnce({
      userId: "admin-1",
      email: "adminpahamin@gmail.com",
    });

    const result = await establishAdminSessionFromLogin();
    vi.unstubAllEnvs();

    expect(result).toBe(true);
    expect(mockCookieSet).toHaveBeenCalledWith(
      "pahamin-admin",
      "admin-access-token",
      expect.objectContaining({
        httpOnly: true,
        sameSite: "strict",
        path: "/",
        maxAge: 3600,
      }),
    );
  });

  it("logoutAdmin juga memanggil signOut local pada Supabase SSR client", async () => {
    await logoutAdmin();

    expect(mockServerSignOut).toHaveBeenCalledWith({ scope: "local" });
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
