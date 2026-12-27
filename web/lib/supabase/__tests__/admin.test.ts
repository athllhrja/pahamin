import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  getAdminSession,
  isConfiguredAdminEmail,
} from "@/lib/supabase/admin";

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

describe("isConfiguredAdminEmail", () => {
  it("mengembalikan false bila env PAHAMIN_ADMIN_EMAIL belum diset", () => {
    const previous = process.env.PAHAMIN_ADMIN_EMAIL;
    delete process.env.PAHAMIN_ADMIN_EMAIL;

    expect(isConfiguredAdminEmail("adminpahamin@gmail.com")).toBe(false);

    if (previous !== undefined) {
      process.env.PAHAMIN_ADMIN_EMAIL = previous;
    }
  });

  it("mencocokkan email admin secara case-insensitive dan tahan spasi", () => {
    const previous = process.env.PAHAMIN_ADMIN_EMAIL;
    process.env.PAHAMIN_ADMIN_EMAIL = "adminpahamin@gmail.com";

    expect(isConfiguredAdminEmail(" AdminPahaMIn@gmail.com ")).toBe(true);
    expect(isConfiguredAdminEmail("mahasiswa@gmail.com")).toBe(false);
    expect(isConfiguredAdminEmail(null)).toBe(false);

    if (previous !== undefined) {
      process.env.PAHAMIN_ADMIN_EMAIL = previous;
    } else {
      delete process.env.PAHAMIN_ADMIN_EMAIL;
    }
  });
});
