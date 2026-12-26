import { describe, expect, it } from "vitest";
import {
  MAX_PDF_SIZE_BYTES,
  MAX_QUESTION_LENGTH,
  validateChatSubmission,
  validatePdfFile,
} from "@/lib/schemas/ruang-paham";

function createTestFile(name: string, type: string, sizeBytes: number): File {
  const bytes = new Uint8Array(sizeBytes);
  return new File([bytes], name, { type });
}

describe("ruang-paham Zod schema validation", () => {
  it("menerima berkas PDF valid di bawah batas 5 MB", () => {
    const validPdf = createTestFile("materi.pdf", "application/pdf", 1024);
    expect(validatePdfFile(validPdf)).toBeNull();
  });

  it("menolak berkas non-PDF", () => {
    const imageFile = createTestFile("gambar.png", "image/png", 1024);
    expect(validatePdfFile(imageFile)).toBe(
      "Hanya berkas berformat PDF yang didukung."
    );
  });

  it("menolak berkas PDF kosong (0 byte)", () => {
    const emptyPdf = createTestFile("kosong.pdf", "application/pdf", 0);
    expect(validatePdfFile(emptyPdf)).toBe(
      "Berkas PDF kosong dan tidak dapat diproses."
    );
  });

  it("menolak berkas PDF melebihi 5 MB", () => {
    const hugePdf = createTestFile(
      "besar.pdf",
      "application/pdf",
      MAX_PDF_SIZE_BYTES + 1
    );
    expect(validatePdfFile(hugePdf)).toBe(
      "Ukuran berkas PDF melebihi batas 5 MB."
    );
  });

  it("menolak pengiriman bila pertanyaan dan file sama-sama kosong", () => {
    const result = validateChatSubmission("   ", null);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.message).toContain("Tulis pertanyaan atau lampirkan");
    }
  });

  it("menerima pengiriman hanya dengan file PDF tanpa teks", () => {
    const validPdf = createTestFile("kuliah.pdf", "application/pdf", 2048);
    const result = validateChatSubmission("", validPdf);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.file?.name).toBe("kuliah.pdf");
    }
  });

  it("menolak pertanyaan melebihi batas karakter maksimum 1000", () => {
    expect(MAX_QUESTION_LENGTH).toBe(1000);
    expect(validateChatSubmission("a".repeat(MAX_QUESTION_LENGTH), null).ok).toBe(true);
    const longText = "a".repeat(MAX_QUESTION_LENGTH + 1);
    const result = validateChatSubmission(longText, null);
    expect(result.ok).toBe(false);
  });
});
