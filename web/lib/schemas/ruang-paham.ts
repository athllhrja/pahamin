import { z } from "zod";

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
export const MAX_QUESTION_CHARS = 1000;

export const explanationModeSchema = z.enum(["santai", "analogi", "step-by-step"]);
export type ExplanationMode = z.infer<typeof explanationModeSchema>;

export const processDocumentSchema = z.object({
  document_id: z.string().uuid("ID dokumen tidak valid."),
});

export const summaryRequestSchema = z.object({
  regenerate: z.boolean().optional().default(false),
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

export type ProcessDocumentInput = z.infer<typeof processDocumentSchema>;
export type SummaryRequestInput = z.infer<typeof summaryRequestSchema>;
export type ChatRequestInput = z.infer<typeof chatRequestSchema>;
