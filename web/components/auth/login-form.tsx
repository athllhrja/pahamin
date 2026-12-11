"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, Mail } from "lucide-react";
import { toast } from "sonner";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { GitHubIcon } from "@/components/ui/icons/GitHubIcon";
import { GoogleIcon } from "@/components/ui/icons/GoogleIcon";
import { loginWithEmail } from "@/lib/authApi";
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
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    const nextEmailError = validateEmail(email);
    const nextPasswordError = validateRequiredPassword(password);
    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);
    setAuthError(null);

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
      const nextPath = searchParams.get("next");
      const destination =
        nextPath && nextPath.startsWith("/") ? nextPath : "/ruang-paham";
      router.push(destination);
      router.refresh();
    } finally {
      setIsSubmitting(false);
    }
  };

  const socialBtnClass =
    "flex h-12 w-12 cursor-not-allowed items-center justify-center rounded-[6px] border-[1.5px] border-[#7da2ff] bg-white opacity-60";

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
        Don&apos;t have an account?{" "}
        <Link
          href="/register"
          className="font-semibold text-[#2563eb] hover:underline"
        >
          Sign Up
        </Link>
      </p>

      <div className="mt-5 mb-4 text-center text-[14px] text-[#4b5563]">
        or continue With
      </div>

      <div className="flex justify-center gap-3.5">
        <button
          type="button"
          disabled
          title="Segera hadir"
          aria-label="Login dengan Google (Segera hadir)"
          className={socialBtnClass}
        >
          <GoogleIcon className="h-6 w-6" />
        </button>
        <button
          type="button"
          disabled
          title="Segera hadir"
          aria-label="Login dengan GitHub (Segera hadir)"
          className={socialBtnClass}
        >
          <GitHubIcon className="h-6 w-6" />
        </button>
        <button
          type="button"
          disabled
          title="Segera hadir"
          aria-label="Login dengan Apple (Segera hadir)"
          className={`${socialBtnClass} text-2xl font-medium text-[#111827]`}
        >
          
        </button>
      </div>
    </div>
  );
}
