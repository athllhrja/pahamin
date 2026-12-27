import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { POST_LOGIN_NEW_SESSION_PATH } from "@/lib/schemas/auth";
import { proxy } from "@/proxy";

const mockGetClaims = vi.fn();
const mockVerifyAdminToken = vi.fn();

vi.mock("@supabase/ssr", () => ({
  createServerClient: () => ({
    auth: {
      getClaims: (...args: unknown[]) => mockGetClaims(...args),
    },
  }),
}));

vi.mock("@/lib/admin/maintenance", () => ({
  getMaintenanceStatus: async () => ({
    aktif: false,
    pesan: "",
    diperbaruiPada: null,
  }),
}));

vi.mock("@/lib/admin/demo", () => ({
  DEMO_COOKIE: "pahamin-demo",
  hasValidDemoToken: () => false,
}));

vi.mock("@/lib/supabase/admin", () => ({
  ADMIN_COOKIE: "pahamin-admin",
  verifyAdminToken: (token: string) => mockVerifyAdminToken(token),
}));

describe("proxy auth and Server Action guard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon-key");
    mockGetClaims.mockResolvedValue({ data: { claims: null }, error: null });
    mockVerifyAdminToken.mockResolvedValue(null);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("tidak mengalihkan Server Action POST /login agar establishAdminSessionFromLogin tetap berjalan", async () => {
    mockGetClaims.mockResolvedValue({
      data: { claims: { sub: "admin-1" } },
      error: null,
    });

    const request = new NextRequest("http://localhost:3000/login", {
      method: "POST",
      headers: {
        "next-action": "action-establish-admin",
        cookie: "sb-test-auth-token=jwt-token",
      },
    });

    const response = await proxy(request);

    expect(response.status).toBe(200);
    expect(response.headers.get("location")).toBeNull();
    expect(mockGetClaims).not.toHaveBeenCalled();
  });

  it("mengalihkan GET /login ke workspace notebook baru bila mahasiswa sudah login", async () => {
    mockGetClaims.mockResolvedValue({
      data: { claims: { sub: "user-1" } },
      error: null,
    });

    const request = new NextRequest("http://localhost:3000/login", {
      method: "GET",
    });

    const response = await proxy(request);

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(
      `http://localhost:3000${POST_LOGIN_NEW_SESSION_PATH}`,
    );
  });

  it("mengalihkan GET /login ke /admin bila token admin terverifikasi", async () => {
    mockGetClaims.mockResolvedValue({
      data: { claims: { sub: "admin-1" } },
      error: null,
    });
    mockVerifyAdminToken.mockResolvedValueOnce({
      token: "admin-jwt",
      client: {},
    });

    const request = new NextRequest("http://localhost:3000/login", {
      method: "GET",
      headers: {
        cookie: "pahamin-admin=admin-jwt",
      },
    });

    const response = await proxy(request);

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("http://localhost:3000/admin");
  });

  it("mengalihkan pengguna tanpa sesi dari rute terlindungi ke /login?next=...", async () => {
    const request = new NextRequest("http://localhost:3000/kalender", {
      method: "GET",
    });

    const response = await proxy(request);

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(
      "http://localhost:3000/login?next=%2Fkalender",
    );
  });
});
