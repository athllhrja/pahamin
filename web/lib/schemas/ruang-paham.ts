import { z } from "zod";

export const MAX_PDF_SIZE_MB = 5;
export const MAX_PDF_SIZE_BYTES = MAX_PDF_SIZE_MB * 1024 * 1024;
export const MAX_UPLOAD_BYTES = MAX_PDF_SIZE_BYTES;
export const MAX_QUESTION_CHARS = 1000;
export const MAX_QUESTION_LENGTH = MAX_QUESTION_CHARS;

export const explanationModeSchema = z.enum(["santai", "analogi", "step-by-step"]);
export type ExplanationMode = z.infer<typeof explanationModeSchema>;

export const processDocumentSchema = z.object({
  document_id: z.string().uuid("ID dokumen tidak valid."),
  reprocess: z.boolean().optional().default(false),
  bump_version: z.boolean().optional().default(false),
});

export const summaryRequestSchema = z.object({
  regenerate: z.boolean().optional().default(false),
});

export const extractTasksRequestSchema = z.object({
  today: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal acuan tidak valid.")
    .optional(),
  timezone: z.string().min(1).max(64).optional().default("Asia/Jakarta"),
});

export const chatRequestSchema = z.object({
  document_id: z.string().uuid("ID dokumen tidak valid."),
  style: explanationModeSchema.default("santai"),
  question: z
    .string()
    .trim()
    .min(1, "Pertanyaan tidak boleh kosong.")
    .max(MAX_QUESTION_CHARS, "Pertanyaan maksimal 1000 karakter."),
});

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

export type ProcessDocumentInput = z.infer<typeof processDocumentSchema>;
export type SummaryRequestInput = z.infer<typeof summaryRequestSchema>;
export type ChatRequestInput = z.infer<typeof chatRequestSchema>;
