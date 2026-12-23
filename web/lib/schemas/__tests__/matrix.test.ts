import { describe, expect, it } from "vitest";
import {
  MAX_TASK_TITLE_LENGTH,
  getQuadrantFlags,
  getTaskQuadrant,
  validateTaskTitle,
} from "@/lib/schemas/matrix";

describe("matrix Zod schema & quadrant helpers", () => {
  it("memvalidasi judul tugas kosong, terlalu panjang, dan valid", () => {
    expect(validateTaskTitle("   ").ok).toBe(false);
    expect(validateTaskTitle("a".repeat(MAX_TASK_TITLE_LENGTH + 1)).ok).toBe(
      false
    );
    const valid = validateTaskTitle("  Kerjakan Laporan Praktikum  ");
    expect(valid).toEqual({ ok: true, judul: "Kerjakan Laporan Praktikum" });
  });

  it("memetakan flag mendesak & penting ke 4 kuadran dengan tepat", () => {
    expect(getQuadrantFlags("DO")).toEqual({ mendesak: true, penting: true });
    expect(getQuadrantFlags("DECIDE")).toEqual({
      mendesak: false,
      penting: true,
    });
    expect(getQuadrantFlags("DELEGATE")).toEqual({
      mendesak: true,
      penting: false,
    });
    expect(getQuadrantFlags("DELETE")).toEqual({
      mendesak: false,
      penting: false,
    });

    expect(
      getTaskQuadrant({
        id: "1",
        judul: "A",
        mendesak: true,
        penting: true,
        selesai: false,
        posisi: 0,
      })
    ).toBe("DO");
    expect(
      getTaskQuadrant({
        id: "2",
        judul: "B",
        mendesak: false,
        penting: true,
        selesai: false,
        posisi: 0,
      })
    ).toBe("DECIDE");
    expect(
      getTaskQuadrant({
        id: "3",
        judul: "C",
        mendesak: true,
        penting: false,
        selesai: false,
        posisi: 0,
      })
    ).toBe("DELEGATE");
    expect(
      getTaskQuadrant({
        id: "4",
        judul: "D",
        mendesak: false,
        penting: false,
        selesai: false,
        posisi: 0,
      })
    ).toBe("DELETE");
  });
});
