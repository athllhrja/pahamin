import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  addDemoUser,
  deleteDemoUser,
  demoData,
  demoPassword,
  updateDemoStatus,
} from "@/lib/admin/demo";

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: () => undefined,
    set: () => {},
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
});
