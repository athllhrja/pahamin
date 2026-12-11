import { z } from "zod";

export const MAX_PDF_SIZE_MB = 5;
export const MAX_PDF_SIZE_BYTES = MAX_PDF_SIZE_MB * 1024 * 1024;
export const MAX_QUESTION_LENGTH = 4000;

export const pdfFileSchema = z
  .custom<File>((value) => typeof File !== "undefined" && value instanceof File, {
    message: "Berkas tidak valid.",
  })
  .refine(
    (file) =>
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf"),
    {
      message: "Hanya berkas berformat PDF yang didukung.",
    }
  )
  .refine((file) => file.size > 0, {
    message: "Berkas PDF kosong dan tidak dapat diproses.",
  })
  .refine((file) => file.size <= MAX_PDF_SIZE_BYTES, {
    message: `Ukuran berkas PDF melebihi batas ${MAX_PDF_SIZE_MB} MB.`,
  });

export const chatSubmissionSchema = z
  .object({
    question: z
      .string()
      .trim()
      .max(
        MAX_QUESTION_LENGTH,
        `Pertanyaan maksimal ${MAX_QUESTION_LENGTH} karakter.`
      ),
    file: pdfFileSchema.nullable(),
  })
  .refine((data) => data.question.length > 0 || data.file !== null, {
    message: "Tulis pertanyaan atau lampirkan berkas PDF terlebih dahulu.",
  });

export function validatePdfFile(file: File): string | null {
  const parsed = pdfFileSchema.safeParse(file);
  if (!parsed.success) {
    return parsed.error.issues[0]?.message ?? "Berkas PDF tidak valid.";
  }
  return null;
}

export function validateChatSubmission(
  question: string,
  file: File | null
): { ok: true; question: string; file: File | null } | { ok: false; message: string } {
  const parsed = chatSubmissionSchema.safeParse({ question, file });
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Input tidak valid.",
    };
  }
  return {
    ok: true,
    question: parsed.data.question,
    file: parsed.data.file,
  };
}
