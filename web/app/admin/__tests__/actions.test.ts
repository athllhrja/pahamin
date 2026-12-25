import { beforeEach, describe, expect, it, vi } from "vitest";
import { logoutAdmin } from "@/app/admin/actions";

const mockCookieGet = vi.fn();
const mockCookieSet = vi.fn();
const mockRedirect = vi.fn();
const mockSignOut = vi.fn();
const mockCreateAdminClient = vi.fn();

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: mockCookieGet,
    set: mockCookieSet,
  }),
}));

vi.mock("next/navigation", () => ({
  redirect: (...args: unknown[]) => mockRedirect(...args),
  RedirectType: { replace: "replace" },
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/lib/supabase/admin", () => ({
  ADMIN_COOKIE: "pahamin-admin",
  createAdminClient: (token?: string) => mockCreateAdminClient(token),
  getAdminClient: vi.fn(),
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
      path: "/admin",
      maxAge: 0,
    });
    expect(mockRedirect).toHaveBeenCalledWith("/", "replace");
  });
});
