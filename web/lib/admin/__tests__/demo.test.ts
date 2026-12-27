import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  DEMO_COOKIE,
  addDemoUser,
  deleteDemoUser,
  demoData,
  demoMonitoring,
  demoPassword,
  getDemoMaintenance,
  hasValidDemoToken,
  startDemoSession,
  updateDemoMaintenance,
  updateDemoStatus,
} from "@/lib/admin/demo";

const mockCookieStore = new Map<string, string>();

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => {
      const value = mockCookieStore.get(name);
      return value ? { value } : undefined;
    },
    set: (name: string, value: string, options?: { maxAge?: number }) => {
      if (options?.maxAge === 0) {
        mockCookieStore.delete(name);
        return;
      }
      mockCookieStore.set(name, value);
    },
  }),
}));

describe("admin demo store helpers", () => {
  const defaultFilter = {
    menu: "ringkasan" as const,
    cari: "",
    jenis: "" as const,
    tanggal: "",
    halaman: 1,
  };

  beforeEach(() => {
    vi.unstubAllEnvs();
  });

  it("hanya mengaktifkan demoPassword pada mode development tanpa PAHAMIN_ADMIN_EMAIL", () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("PAHAMIN_ADMIN_DEMO_PASSWORD", "demo-pass");
    vi.stubEnv("PAHAMIN_ADMIN_EMAIL", "");
    expect(demoPassword()).toBe("demo-pass");

    vi.stubEnv("PAHAMIN_ADMIN_EMAIL", "admin@example.com");
    expect(demoPassword()).toBeUndefined();

    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("PAHAMIN_ADMIN_EMAIL", "");
    expect(demoPassword()).toBeUndefined();
  });

  it("menambah, mencari, menghapus pengguna demo, dan memperbarui status laporan", () => {
    const initial = demoData(defaultFilter);
    const errDup = addDemoUser({
      fullName: "Duplikat",
      email: "dina@example.org",
      password: "Password123",
    });
    expect(errDup).toBe("Email sudah terdaftar.");

    const addErr = addDemoUser({
      fullName: "Sari Mahasiswa",
      email: "sari@example.org",
      password: "Password123",
    });
    expect(addErr).toBeNull();

    const filtered = demoData({ ...defaultFilter, cari: "sari" });
    expect(filtered.users).toHaveLength(1);
    const sariId = filtered.users[0].id;

    expect(deleteDemoUser(sariId)).toBeNull();
    expect(demoData(defaultFilter).users).toHaveLength(initial.users.length);

    const firstReport = initial.reports[0];
    expect(updateDemoStatus(firstReport.id, "selesai")).toBeNull();
    expect(updateDemoStatus("00000000-0000-4000-8000-000000000000", "baru")).toBe(
      "Laporan tidak ditemukan."
    );
  });

  it("menyediakan data monitoring, pemeliharaan demo, dan validasi token sesi demo", async () => {
    mockCookieStore.clear();
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("PAHAMIN_ADMIN_DEMO_PASSWORD", "demo-pass");
    vi.stubEnv("PAHAMIN_ADMIN_EMAIL", "");

    await startDemoSession();
    const token = mockCookieStore.get(DEMO_COOKIE);
    expect(hasValidDemoToken(token)).toBe(true);
    expect(hasValidDemoToken("token-salah")).toBe(false);

    vi.stubEnv("PAHAMIN_ADMIN_EMAIL", "admin@example.com");
    expect(hasValidDemoToken(token)).toBe(false);

    const monitoring = demoMonitoring();
    expect(monitoring.totalChat).toBeGreaterThan(0);
    expect(monitoring.pdfErrors.length).toBeGreaterThan(0);

    const updated = updateDemoMaintenance(true, "Sedang maintenance uji");
    expect(updated.aktif).toBe(true);
    expect(getDemoMaintenance().pesan).toBe("Sedang maintenance uji");
    updateDemoMaintenance(
      false,
      "PahaMIn sedang dalam pemeliharaan terjadwal. Silakan coba beberapa saat lagi."
    );
  });
});
