import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { SemesterDateField } from "@/components/academic/semester-date-field";
import { SemesterSection } from "@/components/academic/semester-section";

vi.mock("@/lib/stores/academic-store", () => ({
  useAcademicStore: (selector: (state: {
    semesters: Array<{ id: string; nama: string; tanggalMulai: string; tanggalSelesai: string; aktif: boolean }>;
    addSemester: () => Promise<boolean>;
    updateSemester: () => Promise<boolean>;
    toggleSemesterActive: () => Promise<boolean>;
    deleteSemester: () => Promise<boolean>;
  }) => unknown) =>
    selector({
      semesters: [
        {
          id: "sem-1",
          nama: "Ganjil 2026/2027",
          tanggalMulai: "2027-02-10",
          tanggalSelesai: "2027-05-25",
          aktif: true,
        },
      ],
      addSemester: vi.fn(async () => true),
      updateSemester: vi.fn(async () => true),
      toggleSemesterActive: vi.fn(async () => true),
      deleteSemester: vi.fn(async () => true),
    }),
}));

describe("SemesterDateField & SemesterSection date display", () => {
  it("menampilkan tanggal Indonesia tanpa input type=date bawaan browser", () => {
    const filledHtml = renderToStaticMarkup(
      <SemesterDateField
        id="sem-mulai"
        label="Tanggal Mulai"
        value="2027-02-10"
        placeholder="Pilih tanggal mulai"
        onChange={vi.fn()}
      />
    );
    expect(filledHtml).toContain("10 Feb 2027");
    expect(filledHtml).not.toContain('type="date"');

    const emptyHtml = renderToStaticMarkup(
      <SemesterDateField
        id="sem-selesai"
        label="Tanggal Selesai"
        value=""
        placeholder="Pilih tanggal selesai"
        onChange={vi.fn()}
      />
    );
    expect(emptyHtml).toContain("Pilih tanggal selesai");
    expect(emptyHtml).not.toContain('type="date"');

    const sectionHtml = renderToStaticMarkup(<SemesterSection userId="u-1" />);
    expect(sectionHtml).toContain("10 Feb 2027 – 25 Mei 2027");
    expect(sectionHtml).not.toContain("2027-02-10 s.d. 2027-05-25");
  });
});
