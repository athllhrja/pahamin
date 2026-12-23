"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, Mail } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { SocialAuthButtons } from "@/components/auth/social-auth-buttons";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { loginWithEmail } from "@/lib/authApi";
import {
  buildOAuthCallbackUrl,
  resolveSafeRedirectPath,
  type OAuthProvider,
} from "@/lib/schemas/auth";
import { validateEmail, validateRequiredPassword } from "@/lib/validators";
import { cn } from "@/lib/utils";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(() =>
    searchParams.get("auth_error") === "oauth"
      ? "Autentikasi sosial gagal atau dibatalkan. Pastikan metode masuk sudah diaktifkan."
      : null
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAuthError(null);

    const nextEmailError = validateEmail(email);
    const nextPasswordError = validateRequiredPassword(password);
    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);

    if (nextEmailError || nextPasswordError) {
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await loginWithEmail({
        email: email.trim(),
        password,
      });

      if (!result.ok) {
        if (result.status === 401) {
          setAuthError("Email atau password salah");
        } else if (result.status === 429) {
          setAuthError("Terlalu banyak percobaan, coba lagi nanti");
        } else if (result.isNetworkError) {
          setAuthError("Tidak dapat terhubung ke server");
        } else {
          setAuthError(result.message);
        }
        return;
      }

      toast.success("Berhasil masuk ke PahaMIn!");
      const destination = resolveSafeRedirectPath(searchParams.get("next"));
      router.push(destination);
      router.refresh();
    } catch (err) {
      console.error("gagal menghubungi layanan autentikasi", err);
      setAuthError("Gagal menghubungi layanan autentikasi. Coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOAuth = async (provider: OAuthProvider) => {
    setAuthError(null);
    try {
      const supabase = createClient();
      const redirectTo = buildOAuthCallbackUrl(
        window.location.origin,
        searchParams.get("next")
      );
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo,
          ...(provider === "azure" ? { scopes: "email" } : {}),
        },
      });
      if (error) {
        console.error("gagal memulai login sosial", error);
        toast.error("Metode masuk sosial belum diaktifkan pada proyek ini.");
      }
    } catch (err) {
      console.error("gagal memulai autentikasi sosial", err);
      toast.error("Gagal memulai autentikasi sosial.");
    }
  };

  return (
    <div className="flex flex-col">
      <h1 className="text-center text-[38px] leading-tight font-bold text-[#111827]">
        Login
      </h1>
      <p className="mt-1 mb-5 text-center text-[15px] text-[#94a3b8]">
        Welcome back!
      </p>

      {authError && (
        <div
          role="alert"
          aria-live="polite"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-center text-xs font-medium text-red-600"
        >
          {authError}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col">
        <div className="mb-3">
          <label htmlFor="login-email" className="sr-only">
            Email
          </label>
          <div
            className={cn(
              "flex h-[58px] items-center rounded-xl border bg-[#f5f7fa] px-4 shadow-[0_2px_4px_rgba(0,0,0,0.04)] transition focus-within:bg-white",
              emailError
                ? "border-red-500 focus-within:border-red-500"
                : "border-[#cfd5df] focus-within:border-[#2563eb]"
            )}
          >
            <Mail className="mr-3 h-[18px] w-[18px] shrink-0 text-[#6b7280]" />
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="Email"
              value={email}
              disabled={isSubmitting}
              aria-invalid={Boolean(emailError)}
              aria-describedby={emailError ? "login-email-error" : undefined}
              onChange={(event) => {
                const nextValue = event.target.value;
                setEmail(nextValue);
                if (emailError) {
                  setEmailError(validateEmail(nextValue));
                }
              }}
              className="w-full bg-transparent text-[14px] text-[#374151] placeholder-[#6b7280] outline-none disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>
          {emailError && (
            <p id="login-email-error" className="mt-1 text-sm text-red-600">
              {emailError}
            </p>
          )}
        </div>

        <div className="mb-3">
          <PasswordInput
            id="login-password"
            name="password"
            label="Password"
            placeholder="Password"
            autoComplete="current-password"
            value={password}
            disabled={isSubmitting}
            error={passwordError}
            onChange={(event) => {
              const nextValue = event.target.value;
              setPassword(nextValue);
              if (passwordError) {
                setPasswordError(validateRequiredPassword(nextValue));
              }
            }}
          />
        </div>

        <div className="mt-1 mb-4 flex items-center justify-between">
          <label className="flex cursor-pointer items-center gap-2 text-[13px] text-[#374151]">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(event) => setRememberMe(event.target.checked)}
              className="h-[15px] w-[15px] rounded border-[#cfd5df] accent-[#2563eb]"
            />
            <span>Remember me</span>
          </label>
          <Link
            href="/forgot-password"
            className="text-[13px] font-medium text-[#2563eb] hover:underline"
          >
            Forgot Password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
          className="flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-[8px] bg-[#2962ff] text-[18px] font-semibold text-white transition hover:bg-[#1f54e8] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Memproses...</span>
            </>
          ) : (
            "Login"
          )}
        </button>
      </form>

      <p className="mt-4 text-center text-xs text-[#4b5563]">
        Belum punya akun?{" "}
        <Link href="/register" className="font-semibold text-[#2563eb] hover:underline">
          Daftar
        </Link>
      </p>

      <div className="mt-5 mb-4 text-center text-[14px] text-[#4b5563]">
        or continue With
      </div>

      <SocialAuthButtons onSelectProvider={(provider) => void handleOAuth(provider)} />
    </div>
  );
}
