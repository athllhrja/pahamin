import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email wajib diisi.")
    .email("Format email tidak valid."),
  password: z
    .string()
    .min(1, "Kata sandi wajib diisi.")
    .min(8, "Kata sandi minimal 8 karakter."),
  rememberMe: z.boolean().optional(),
});

export const registerSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Nama lengkap minimal 2 karakter.")
    .max(100, "Nama lengkap maksimal 100 karakter."),
  email: z
    .string()
    .trim()
    .min(1, "Email wajib diisi.")
    .email("Format email tidak valid."),
  password: z
    .string()
    .min(8, "Kata sandi minimal 8 karakter.")
    .max(72, "Kata sandi maksimal 72 karakter.")
    .regex(/[A-Z]/, "Kata sandi wajib mengandung minimal 1 huruf besar.")
    .regex(/[a-z]/, "Kata sandi wajib mengandung minimal 1 huruf kecil.")
    .regex(/[0-9]/, "Kata sandi wajib mengandung minimal 1 angka."),
  rememberMe: z.boolean().optional(),
});

export const deleteAccountSchema = z.object({
  confirmation: z.literal("HAPUS AKUN", {
    message: "Ketik HAPUS AKUN untuk mengonfirmasi penghapusan akun.",
  }),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type DeleteAccountInput = z.infer<typeof deleteAccountSchema>;
export type OAuthProvider = "google" | "github" | "discord";

export const POST_LOGIN_NEW_SESSION_PATH = "/ruang-paham?new=1";

export function resolveSafeRedirectPath(nextPath: string | null): string {
  if (!nextPath) {
    return "/ruang-paham";
  }
  const trimmed = nextPath.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.includes("\\")) {
    return "/ruang-paham";
  }
  return trimmed;
}

export function resolvePostAuthDestination(nextPath: string | null): string {
  const destination = resolveSafeRedirectPath(nextPath);
  if (destination === "/ruang-paham") {
    return POST_LOGIN_NEW_SESSION_PATH;
  }
  return destination;
}

export function buildOAuthCallbackUrl(
  origin: string,
  nextPath: string | null
): string {
  const callbackUrl = new URL("/auth/callback", origin);
  const destination = resolveSafeRedirectPath(nextPath);
  if (destination !== "/ruang-paham") {
    callbackUrl.searchParams.set("next", destination);
  }
  return callbackUrl.toString();
}
