import { beforeEach, describe, expect, it, vi } from "vitest";
import { getAdminSession } from "@/lib/supabase/admin";

const mockCookieGet = vi.fn();
const mockGetUser = vi.fn();
const mockRpc = vi.fn();

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: mockCookieGet,
  }),
}));

vi.mock("@supabase/supabase-js", () => ({
  createClient: vi.fn(() => ({
    auth: {
      getUser: mockGetUser,
    },
    rpc: mockRpc,
  })),
}));

describe("admin supabase session", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key";
    process.env.PAHAMIN_ADMIN_EMAIL = "Admin@Example.com";
  });

  it("memverifikasi user dan akses_admin secara paralel lalu mengembalikan sesi", async () => {
    mockCookieGet.mockReturnValue({ value: "jwt-token" });
    mockGetUser.mockResolvedValueOnce({
      data: { user: { email: "admin@example.com" } },
      error: null,
    });
    mockRpc.mockResolvedValueOnce({ data: true, error: null });

    const session = await getAdminSession();

    expect(mockGetUser).toHaveBeenCalledWith("jwt-token");
    expect(mockRpc).toHaveBeenCalledWith("akses_admin");
    expect(session?.token).toBe("jwt-token");
  });

  it("mengembalikan null ketika email bukan admin meskipun token valid", async () => {
    mockCookieGet.mockReturnValue({ value: "jwt-token" });
    mockGetUser.mockResolvedValueOnce({
      data: { user: { email: "student@example.com" } },
      error: null,
    });
    mockRpc.mockResolvedValueOnce({ data: false, error: null });

    const session = await getAdminSession();

    expect(session).toBeNull();
  });
});
