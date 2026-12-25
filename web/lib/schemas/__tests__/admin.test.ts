import { describe, expect, it } from "vitest";
import {
  adminFeedbacksSchema,
  adminFilterSchema,
  adminLoginSchema,
  adminStatusSchema,
  adminSummarySchema,
  adminUserSchema,
  adminUsersSchema,
  llmLimitsSchema,
} from "@/lib/schemas/admin";

describe("admin Zod schemas", () => {
  it("menetapkan nilai fallback aman pada adminFilterSchema", () => {
    const fallback = adminFilterSchema.parse({
      menu: "tidak-ada",
      jenis: "lainnya",
      tanggal: "bukan-tanggal",
      halaman: "0",
    });

    expect(fallback).toEqual({
      menu: "ringkasan",
      cari: "",
      jenis: "",
      tanggal: "",
      halaman: 1,
    });
  });

  it("memvalidasi login, pengguna baru, dan status laporan admin", () => {
    expect(adminLoginSchema.safeParse({ password: "" }).success).toBe(false);
    expect(adminLoginSchema.safeParse({ password: "rahasia" }).success).toBe(
      true
    );

    expect(
      adminUserSchema.safeParse({
        fullName: "Calvin Lado",
        email: "calvin@example.com",
        password: "Password123",
      }).success
    ).toBe(true);
    expect(
      adminUserSchema.safeParse({
        fullName: "Calvin",
        email: "calvin@example.com",
        password: "password123",
      }).success
    ).toBe(false);

    expect(
      adminStatusSchema.safeParse({
        id: "550e8400-e29b-41d4-a716-446655440000",
        status: "diproses",
      }).success
    ).toBe(true);
  });

  it("memvalidasi keluaran RPC admin dan batas LLM Ollama/Gemini", () => {
    expect(
      adminSummarySchema.safeParse({
        pengguna: 10,
        tugas: 20,
        selesai: 12,
        pdfSiap: 8,
        pdfGagal: 1,
        bugTerbuka: 2,
      }).success
    ).toBe(true);

    expect(
      adminUsersSchema.safeParse([
        {
          id: "u-1",
          nama: "Raka",
          email: "raka@example.org",
          terdaftar: "2026-12-20",
          tugas: 3,
          dokumen: 1,
          isAdmin: false,
        },
      ]).success
    ).toBe(true);

    expect(
      adminFeedbacksSchema.safeParse([
        {
          id: "f-1",
          jenis: "bug",
          isi: "Contoh laporan",
          status: "baru",
          dibuat_pada: "2026-12-24",
        },
      ]).success
    ).toBe(true);

    expect(
      llmLimitsSchema.safeParse({
        provider: "gemini",
        model: "gemini-2.5-flash",
        context_tokens: 4096,
        question_chars: 1000,
        chat_per_minute: 20,
        pdf_per_minute: 5,
      }).success
    ).toBe(true);
    expect(
      llmLimitsSchema.safeParse({
        provider: "unknown",
        model: "x",
        context_tokens: 4096,
        question_chars: 1000,
        chat_per_minute: 20,
        pdf_per_minute: 5,
      }).success
    ).toBe(false);
  });
});
