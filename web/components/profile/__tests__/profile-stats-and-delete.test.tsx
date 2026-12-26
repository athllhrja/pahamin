import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ProfileStatsCard } from "@/components/profile/profile-stats-card";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn(), refresh: vi.fn() }),
}));

describe("ProfileStatsCard P0 metrics & self-delete", () => {
  it("menampilkan 4 metrik aktivitas belajar dan tombol hapus akun permanen (FR-PROF-02, FR-PRIV-02)", () => {
    const html = renderToStaticMarkup(
      <ProfileStatsCard
        filesUploaded={4}
        tasksCompleted={9}
        chatQuestionsCount={17}
        streakCount={5}
        isDemo={false}
        onLogout={() => {}}
      />
    );

    expect(html).toContain("Dokumen siap");
    expect(html).toContain(">4<");
    expect(html).toContain("Tugas selesai");
    expect(html).toContain(">9<");
    expect(html).toContain("Pertanyaan diajukan");
    expect(html).toContain(">17<");
    expect(html).toContain("5 streak belajar!");
    expect(html).toContain("Hapus Akun Permanen");
  });

  it("menonaktifkan tombol hapus akun permanen pada mode demo", () => {
    const html = renderToStaticMarkup(
      <ProfileStatsCard
        filesUploaded={0}
        tasksCompleted={0}
        chatQuestionsCount={0}
        streakCount={0}
        isDemo
        onLogout={() => {}}
      />
    );

    expect(html).toContain("Hapus Akun Permanen");
    expect(html).toMatch(/disabled=""[^>]*>.*Hapus Akun Permanen|Hapus Akun Permanen.*disabled/);
  });
});
