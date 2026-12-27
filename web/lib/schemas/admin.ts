import { z } from "zod";
import { registerSchema } from "@/lib/schemas/auth";
import { isPasswordValid } from "@/lib/validators";

export const adminUserSchema = registerSchema
  .omit({ rememberMe: true })
  .refine(({ password }) => isPasswordValid(password), {
    path: ["password"],
    message: "Gunakan huruf besar, huruf kecil, dan angka.",
  });

export const adminLoginSchema = z.object({
  password: z
    .string()
    .min(1, "Masukkan password admin.")
    .max(1024, "Password terlalu panjang."),
});

export const adminFilterSchema = z.object({
  menu: z
    .enum(["ringkasan", "umpan-balik", "pengguna", "pemeliharaan"])
    .catch("ringkasan"),
  cari: z.string().trim().max(255).catch(""),
  jenis: z.enum(["", "bug", "feedback"]).catch(""),
  tanggal: z.union([z.literal(""), z.iso.date()]).catch(""),
  halaman: z.coerce.number().int().min(1).max(1000000).catch(1),
});

export const adminStatusSchema = z.object({
  id: z.uuid(),
  status: z.enum(["baru", "diproses", "selesai"]),
});

export const adminSummarySchema = z.object({
  pengguna: z.number(),
  tugas: z.number(),
  selesai: z.number(),
  pdfSiap: z.number(),
  pdfGagal: z.number(),
  bugTerbuka: z.number(),
});

export const adminUserItemSchema = z.object({
  id: z.string(),
  isAdmin: z.boolean().optional(),
  nama: z.string().nullable(),
  email: z.string().nullable(),
  terdaftar: z.string(),
  tugas: z.number(),
  dokumen: z.number(),
});

export const adminFeedbackItemSchema = z.object({
  id: z.string(),
  jenis: z.enum(["bug", "feedback"]),
  isi: z.string(),
  status: z.enum(["baru", "diproses", "selesai"]),
  dibuat_pada: z.string(),
});

export const adminUsersSchema = z.array(adminUserItemSchema);
export const adminFeedbacksSchema = z.array(adminFeedbackItemSchema);

export const llmLimitsSchema = z.object({
  provider: z.enum(["ollama", "gemini"]),
  model: z.string(),
  context_tokens: z.number().int().positive(),
  question_chars: z.number().int().positive(),
  chat_per_minute: z.number().int().positive(),
  pdf_per_minute: z.number().int().positive(),
});

export const adminPdfErrorItemSchema = z.object({
  kode: z.string(),
  jumlah: z.number().int().nonnegative(),
});

export const adminMonitoringSchema = z.object({
  pdfErrors: z.array(adminPdfErrorItemSchema),
  totalChat: z.number().int().nonnegative(),
  insufficientChat: z.number().int().nonnegative(),
  totalUkuranPdf: z.number().nonnegative(),
  totalPotongan: z.number().int().nonnegative(),
});

export const adminMaintenanceSchema = z.object({
  aktif: z.boolean(),
  pesan: z
    .string()
    .trim()
    .min(1, "Pesan pemeliharaan wajib diisi.")
    .max(500, "Pesan pemeliharaan maksimal 500 karakter."),
  diperbarui_pada: z.string().optional(),
});

export type AdminFilter = z.infer<typeof adminFilterSchema>;
export type AdminStatus = z.infer<typeof adminStatusSchema>["status"];
export type AdminSummary = z.infer<typeof adminSummarySchema>;
export type AdminUser = z.infer<typeof adminUserItemSchema>;
export type AdminFeedback = z.infer<typeof adminFeedbackItemSchema>;
export type LlmLimitsData = z.infer<typeof llmLimitsSchema>;
export type AdminMonitoring = z.infer<typeof adminMonitoringSchema>;
export type AdminMaintenance = z.infer<typeof adminMaintenanceSchema>;
