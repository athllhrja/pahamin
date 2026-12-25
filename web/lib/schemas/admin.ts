import { z } from "zod";
import { registerSchema } from "@/lib/schemas/auth";
import { isPasswordValid } from "@/lib/validators";

export const adminUserSchema = registerSchema.omit({ rememberMe: true }).refine(
  ({ password }) => isPasswordValid(password),
  { path: ["password"], message: "Gunakan huruf besar, huruf kecil, dan angka." }
);

export const adminLoginSchema = z.object({
  password: z.string().min(1, "Masukkan password admin.").max(1024, "Password terlalu panjang."),
});

export const adminFilterSchema = z.object({
  menu: z.enum(["ringkasan", "umpan-balik", "pengguna"]).catch("ringkasan"),
  cari: z.string().trim().max(255).catch(""),
  jenis: z.enum(["", "bug", "feedback"]).catch(""),
  tanggal: z.union([z.literal(""), z.iso.date()]).catch(""),
  halaman: z.coerce.number().int().min(1).max(1000000).catch(1),
});

export const adminStatusSchema = z.object({
  id: z.uuid(),
  status: z.enum(["baru", "diproses", "selesai"]),
});

export type AdminFilter = z.infer<typeof adminFilterSchema>;
export type AdminStatus = z.infer<typeof adminStatusSchema>["status"];

export interface AdminSummary {
  pengguna: number;
  tugas: number;
  selesai: number;
  pdfSiap: number;
  pdfGagal: number;
  bugTerbuka: number;
}

export interface AdminUser {
  id: string;
  isAdmin?: boolean;
  nama: string | null;
  email: string | null;
  terdaftar: string;
  tugas: number;
  dokumen: number;
}

export interface AdminFeedback {
  id: string;
  jenis: "bug" | "feedback";
  isi: string;
  status: AdminStatus;
  dibuat_pada: string;
}
