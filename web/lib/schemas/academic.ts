import { z } from "zod";

export const COURSE_COLOR_OPTIONS = [
  "#2563EB",
  "#059669",
  "#D97706",
  "#7C3AED",
  "#DC2626",
  "#0891B2",
] as const;

export type CourseColorHex = (typeof COURSE_COLOR_OPTIONS)[number];

export const COURSE_COLOR_PRESETS: ReadonlyArray<{
  hex: CourseColorHex;
  label: string;
  dotClass: string;
  ringClass: string;
}> = [
  { hex: "#2563EB", label: "Biru", dotClass: "bg-[#2563EB]", ringClass: "ring-[#2563EB]" },
  { hex: "#059669", label: "Hijau", dotClass: "bg-[#059669]", ringClass: "ring-[#059669]" },
  { hex: "#D97706", label: "Oranye", dotClass: "bg-[#D97706]", ringClass: "ring-[#D97706]" },
  { hex: "#7C3AED", label: "Ungu", dotClass: "bg-[#7C3AED]", ringClass: "ring-[#7C3AED]" },
  { hex: "#DC2626", label: "Merah", dotClass: "bg-[#DC2626]", ringClass: "ring-[#DC2626]" },
  { hex: "#0891B2", label: "Sian", dotClass: "bg-[#0891B2]", ringClass: "ring-[#0891B2]" },
];

export const COURSE_ICON_OPTIONS = [
  { key: "book", label: "Buku" },
  { key: "code", label: "Pemrograman" },
  { key: "flask", label: "Sains" },
  { key: "calculator", label: "Matematika" },
  { key: "landmark", label: "Humaniora" },
  { key: "pen", label: "Penulisan" },
] as const;

export type CourseIconKey = (typeof COURSE_ICON_OPTIONS)[number]["key"];

export const DOCUMENT_CATEGORIES = [
  { key: "materi", label: "Materi Kuliah" },
  { key: "silabus", label: "Silabus / RPS" },
  { key: "referensi", label: "Referensi / Jurnal" },
  { key: "tugas", label: "Lembar Tugas" },
] as const;

export type DocumentCategory = (typeof DOCUMENT_CATEGORIES)[number]["key"];

export function getDocumentCategoryLabel(category: string | null | undefined): string {
  const found = DOCUMENT_CATEGORIES.find((item) => item.key === category);
  return found ? found.label : "Materi Kuliah";
}

export interface SemesterItem {
  id: string;
  nama: string;
  tanggalMulai: string;
  tanggalSelesai: string;
  aktif: boolean;
}

export interface CourseItem {
  id: string;
  semesterId: string | null;
  kode: string | null;
  nama: string;
  warna: string;
  ikon: CourseIconKey;
}

function isValidIsoCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [y, m, d] = value.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

export const semesterSchema = z
  .object({
    nama: z
      .string()
      .trim()
      .min(1, "Nama semester wajib diisi.")
      .max(60, "Nama semester maksimal 60 karakter."),
    tanggalMulai: z
      .string()
      .trim()
      .refine(isValidIsoCalendarDate, "Tanggal mulai tidak valid."),
    tanggalSelesai: z
      .string()
      .trim()
      .refine(isValidIsoCalendarDate, "Tanggal selesai tidak valid."),
    aktif: z.boolean().default(true),
  })
  .refine((data) => data.tanggalSelesai > data.tanggalMulai, {
    path: ["tanggalSelesai"],
    message: "Tanggal selesai harus lebih besar dari tanggal mulai.",
  });

export type SemesterInput = z.infer<typeof semesterSchema>;

export const courseSchema = z.object({
  nama: z
    .string()
    .trim()
    .min(1, "Nama mata kuliah wajib diisi.")
    .max(100, "Nama mata kuliah maksimal 100 karakter."),
  kode: z
    .string()
    .trim()
    .max(20, "Kode mata kuliah maksimal 20 karakter.")
    .nullable()
    .optional()
    .transform((val) => (val ? val : null)),
  semesterId: z
    .string()
    .trim()
    .nullable()
    .optional()
    .transform((val) => (val && val.length > 0 ? val : null))
    .refine(
      (val) => val === null || z.string().uuid().safeParse(val).success,
      "Semester terpilih tidak valid."
    ),
  warna: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Warna penanda tidak valid."),
  ikon: z.enum(["book", "code", "flask", "calculator", "landmark", "pen"]),
});

export type CourseInput = z.infer<typeof courseSchema>;
