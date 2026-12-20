import { z } from "zod";

export const profileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Nama lengkap minimal 2 karakter.")
    .max(100, "Nama lengkap maksimal 100 karakter."),
  username: z
    .string()
    .trim()
    .min(2, "Username minimal 2 karakter.")
    .max(50, "Username maksimal 50 karakter."),
  phone: z
    .string()
    .trim()
    .max(20, "Nomor telepon maksimal 20 karakter.")
    .refine(
      (val) => val.length === 0 || /^[0-9+\-\s()]{8,20}$/.test(val),
      "Format nomor telepon tidak valid."
    ),
  bio: z
    .string()
    .trim()
    .max(120, "Bio maksimal 120 karakter."),
  institution: z.string().trim().max(100, "Institusi maksimal 100 karakter."),
  major: z.string().trim().max(100, "Jurusan maksimal 100 karakter."),
  semester: z.string().trim().max(40, "Semester maksimal 40 karakter."),
  city: z.string().trim().max(80, "Kota maksimal 80 karakter."),
});

export type ProfileFormInput = z.infer<typeof profileSchema>;
