"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { PasswordStrengthChecklist } from "@/components/auth/PasswordStrengthChecklist";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { resetPasswordWithToken } from "@/lib/authApi";
import { createClient } from "@/lib/supabase/client";
import { isPasswordValid, validatePasswordMatch } from "@/lib/validators";

export function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryToken =
    searchParams.get("token")?.trim() ??
    searchParams.get("token_hash")?.trim() ??
    "";

  const [hasRecoverySession, setHasRecoverySession] = useState(false);
  const [checkingSession, setCheckingSession] = useState(!queryToken);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [touchedPassword, setTouchedPassword] = useState(false);
  const [touchedConfirm, setTouchedConfirm] = useState(false);
  const [tokenExpired, setTokenExpired] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (queryToken) {
      return;
    }

    let cancelled = false;
    const checkSession = async () => {
      try {
        const supabase = createClient();
        const { data } = await supabase.auth.getSession();
        if (!cancelled) {
          setHasRecoverySession(Boolean(data.session));
        }
      } catch {
        if (!cancelled) {
          setHasRecoverySession(false);
        }
      } finally {
        if (!cancelled) {
          setCheckingSession(false);
        }
      }
    };

    void checkSession();
    return () => {
      cancelled = true;
    };
  }, [queryToken]);

  const effectiveToken = queryToken || (hasRecoverySession ? "session" : "");

  if (checkingSession) {
    return (
      <div className="flex flex-col items-center py-8 text-center text-sm text-[#6b7280]">
        Memeriksa tautan reset...
      </div>
    );
  }

  if (!effectiveToken) {
    return (
      <div className="flex flex-col items-center text-center">
        <h1 className="text-[32px] leading-tight font-bold text-[#111827]">
          Reset Password
        </h1>
        <div
          role="alert"
          className="mt-5 w-full rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600"
        >
          Tautan tidak valid
        </div>
        <Link
          href="/forgot-password"
          className="mt-5 text-sm font-semibold text-[#2563eb] hover:underline"
        >
          Minta tautan reset baru
        </Link>
      </div>
    );
  }

  const passwordError =
    touchedPassword && !isPasswordValid(password)
      ? "Password belum memenuhi semua syarat."
      : null;
  const confirmError = touchedConfirm
    ? validatePasswordMatch(password, confirmPassword)
    : null;
  const isFormValid =
    isPasswordValid(password) &&
    validatePasswordMatch(password, confirmPassword) === null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting || !isFormValid) {
      setTouchedPassword(true);
      setTouchedConfirm(true);
      return;
    }

    setTokenExpired(false);
    setSubmitError(null);
    setIsSubmitting(true);

    try {
      const result = await resetPasswordWithToken({
        token: effectiveToken,
        new_password: password,
      });

      if (!result.ok) {
        if (
          result.status === 400 ||
          result.status === 401 ||
          result.status === 410
        ) {
          setTokenExpired(true);
          setSubmitError("Tautan sudah kedaluwarsa, minta tautan baru");
          return;
        }
        setSubmitError(result.message);
        return;
      }

      toast.success("Password berhasil diubah");
      router.push("/login");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col">
      <h1 className="text-center text-[32px] leading-tight font-bold text-[#111827] sm:text-[36px]">
        Reset Password
      </h1>
      <p className="mt-1 mb-5 text-center text-[14px] text-[#6b7280]">
        Buat password baru untuk akunmu.
      </p>

      {submitError && (
        <div
          role="alert"
          aria-live="polite"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-center text-xs font-medium text-red-600"
        >
          {submitError}
          {tokenExpired && (
            <>
              {" "}
              <Link
                href="/forgot-password"
                className="font-semibold text-[#2563eb] underline"
              >
                Minta tautan baru
              </Link>
            </>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col">
        <div className="mb-3">
          <PasswordInput
            id="reset-new-password"
            name="newPassword"
            label="Password Baru"
            placeholder="Password Baru"
            autoComplete="new-password"
            value={password}
            disabled={isSubmitting}
            error={passwordError}
            onChange={(event) => setPassword(event.target.value)}
            onBlur={() => setTouchedPassword(true)}
          />
          <PasswordStrengthChecklist password={password} />
        </div>

        <div className="mb-5">
          <PasswordInput
            id="reset-confirm-password"
            name="confirmNewPassword"
            label="Konfirmasi Password Baru"
            placeholder="Konfirmasi Password Baru"
            autoComplete="new-password"
            value={confirmPassword}
            disabled={isSubmitting}
            error={confirmError}
            onChange={(event) => setConfirmPassword(event.target.value)}
            onBlur={() => setTouchedConfirm(true)}
          />
        </div>

        <button
          type="submit"
          disabled={!isFormValid || isSubmitting}
          aria-busy={isSubmitting}
          className="flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-[8px] bg-[#2962ff] text-[16px] font-semibold text-white transition hover:bg-[#1f54e8] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Menyimpan...</span>
            </>
          ) : (
            "Ubah Password"
          )}
        </button>
      </form>
    </div>
  );
}
