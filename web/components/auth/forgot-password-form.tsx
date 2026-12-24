"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { Loader2, Mail } from "lucide-react";
import { requestForgotPassword } from "@/lib/authApi";
import { validateEmail } from "@/lib/validators";
import { cn } from "@/lib/utils";

const RESEND_COOLDOWN_SECONDS = 60;
const NEUTRAL_CONFIRMATION_MESSAGE =
  "Jika email terdaftar, tautan reset telah dikirim.";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) {
      return;
    }
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const sendResetRequest = async () => {
    if (isSubmitting) {
      return;
    }
    const nextEmailError = validateEmail(email);
    setEmailError(nextEmailError);
    if (nextEmailError) {
      return;
    }

    setIsSubmitting(true);
    try {
      await requestForgotPassword({ email: email.trim() });
      setSubmitted(true);
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await sendResetRequest();
  };

  return (
    <div className="flex flex-col">
      <h1 className="text-center text-[32px] leading-tight font-bold text-[#111827] sm:text-[36px]">
        Forgot Password
      </h1>
      <p className="mt-2 mb-6 text-center text-[14px] leading-relaxed text-[#6b7280]">
        Masukkan email akunmu, kami akan mengirim tautan untuk mengatur ulang
        password.
      </p>

      {submitted && (
        <div
          role="status"
          aria-live="polite"
          className="mb-4 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-center text-sm font-medium text-[#1e3a8a]"
        >
          {NEUTRAL_CONFIRMATION_MESSAGE}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col">
        <div className="mb-4">
          <label htmlFor="forgot-email" className="sr-only">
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
              id="forgot-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="Email"
              value={email}
              disabled={isSubmitting}
              aria-invalid={Boolean(emailError)}
              aria-describedby={emailError ? "forgot-email-error" : undefined}
              onChange={(event) => {
                const nextValue = event.target.value;
                setEmail(nextValue);
                if (emailError) {
                  setEmailError(validateEmail(nextValue));
                }
              }}
              className="w-full bg-transparent text-[14px] text-[#111827] placeholder-[#6b7280] outline-none disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>
          {emailError && (
            <p id="forgot-email-error" className="mt-1 text-sm text-red-600">
              {emailError}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting || (submitted && cooldown > 0)}
          aria-busy={isSubmitting}
          className="flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-[8px] bg-[#2962ff] text-[16px] font-semibold text-white transition hover:bg-[#1f54e8] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Mengirim...</span>
            </>
          ) : submitted ? (
            cooldown > 0 ? (
              `Kirim ulang (${cooldown}d)`
            ) : (
              "Kirim ulang"
            )
          ) : (
            "Kirim Tautan Reset"
          )}
        </button>
      </form>

      <p className="mt-5 text-center text-xs font-medium text-[#4b5563]">
        <Link
          href="/login"
          className="font-semibold text-[#2563eb] hover:underline"
        >
          Kembali ke Login
        </Link>
      </p>
    </div>
  );
}
