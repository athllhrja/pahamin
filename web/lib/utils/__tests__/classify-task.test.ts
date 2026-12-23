import { describe, expect, it } from "vitest";
import {
  classifyTaskText,
  detectDeadlineFromText,
  formatDeadlineBadge,
} from "@/lib/utils/classify-task";

const FIXED_DATE = new Date(2026, 11, 11);

describe("classifyTaskText & deadline helpers", () => {
  it("mendeteksi tenggat hari ini, besok, lusa, dan minggu depan", () => {
    expect(detectDeadlineFromText("Kumpul hari ini", FIXED_DATE)).toBe(
      "2026-12-11"
    );
    expect(detectDeadlineFromText("Laporan besok jam 8", FIXED_DATE)).toBe(
      "2026-12-12"
    );
    expect(detectDeadlineFromText("Ujian lusa", FIXED_DATE)).toBe("2026-12-13");
    expect(detectDeadlineFromText("Presentasi minggu depan", FIXED_DATE)).toBe(
      "2026-12-18"
    );
  });

  it("mengklasifikasikan kalimat natural ke kuadran yang sesuai", () => {
    const doSuggestion = classifyTaskText(
      "Kumpul laporan praktikum besok jam 8",
      FIXED_DATE
    );
    expect(doSuggestion?.quadrant).toBe("DO");
    expect(doSuggestion?.suggestedDeadline).toBe("2026-12-12");

    const decideSuggestion = classifyTaskText(
      "Revisi bab 2 skripsi",
      FIXED_DATE
    );
    expect(decideSuggestion?.quadrant).toBe("DECIDE");

    const delegateSuggestion = classifyTaskText(
      "Titip fotokopi modul ke teman",
      FIXED_DATE
    );
    expect(delegateSuggestion?.quadrant).toBe("DELEGATE");

    const deleteSuggestion = classifyTaskText(
      "Rapikan folder lama opsional",
      FIXED_DATE
    );
    expect(deleteSuggestion?.quadrant).toBe("DELETE");
  });

  it("memformat badge tenggat terlambat, hari ini, besok, dan mendatang", () => {
    expect(formatDeadlineBadge("2026-12-10", FIXED_DATE)).toEqual({
      label: "Terlambat",
      tone: "overdue",
    });
    expect(formatDeadlineBadge("2026-12-11", FIXED_DATE)).toEqual({
      label: "Hari ini",
      tone: "today",
    });
    expect(formatDeadlineBadge("2026-12-12", FIXED_DATE)).toEqual({
      label: "Besok",
      tone: "tomorrow",
    });
    const upcoming = formatDeadlineBadge("2026-12-20", FIXED_DATE);
    expect(upcoming?.tone).toBe("upcoming");
    expect(upcoming?.label).toContain("20");
  });

  it("regresi: tidak membaca angka berdiri sendiri sebagai tanggal dan membaca 12 Des dengan benar", () => {
    expect(detectDeadlineFromText("Revisi bab 2 skripsi", FIXED_DATE)).toBeNull();
    expect(
      classifyTaskText("Revisi bab 2 skripsi", FIXED_DATE)?.suggestedDeadline
    ).toBeNull();
    expect(detectDeadlineFromText("Baca pasal 3", FIXED_DATE)).toBeNull();
    expect(detectDeadlineFromText("Kuliah jam 8", FIXED_DATE)).toBeNull();
    expect(detectDeadlineFromText("Besok kuliah jam 8", FIXED_DATE)).toBe(
      "2026-12-12"
    );
    expect(detectDeadlineFromText("Kumpul 12 Des", FIXED_DATE)).toBe(
      "2026-12-12"
    );
  });
});
