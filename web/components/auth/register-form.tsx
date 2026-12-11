"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Mail, User } from "lucide-react";
import { toast } from "sonner";
import { PasswordStrengthChecklist } from "@/components/auth/PasswordStrengthChecklist";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { registerUser } from "@/lib/authApi";
import {
  isPasswordValid,
  validateEmail,
  validateFullName,
  validatePasswordMatch,
} from "@/lib/validators";
import { cn } from "@/lib/utils";

interface RegisterTouchedState {
  name: boolean;
  email: boolean;
  password: boolean;
  confirmPassword: boolean;
}

export function RegisterForm() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [touched, setTouched] = useState<RegisterTouchedState>({
    name: false,
    email: false,
    password: false,
    confirmPassword: false,
  });
  const [serverErrors, setServerErrors] = useState<Record<string, string>>({});
  const [emailConflict, setEmailConflict] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const clearServerFieldError = (field: string) => {
    setServerErrors((prev) => {
      if (!(field in prev)) {
        return prev;
      }
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const nameError =
    serverErrors.name ?? (touched.name ? validateFullName(name) : null);
  const emailError =
    serverErrors.email ?? (touched.email ? validateEmail(email) : null);
  const passwordError =
    serverErrors.password ??
    (touched.password && !isPasswordValid(password)
      ? "Password belum memenuhi semua syarat."
      : null);
  const confirmError = touched.confirmPassword
    ? validatePasswordMatch(password, confirmPassword)
    : null;

  const isFormValid =
    validateFullName(name) === null &&
    validateEmail(email) === null &&
    isPasswordValid(password) &&
    validatePasswordMatch(password, confirmPassword) === null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting || !isFormValid) {
      setTouched({
        name: true,
        email: true,
        password: true,
        confirmPassword: true,
      });
      return;
    }

    setServerErrors({});
    setEmailConflict(false);
    setAuthError(null);
    setIsSubmitting(true);

    try {
      const result = await registerUser({
        name: name.trim(),
        email: email.trim(),
        password,
      });

      if (!result.ok) {
        if (result.status === 409) {
          setEmailConflict(true);
          setServerErrors({ email: "Email sudah terdaftar" });
          return;
        }
        if (result.status === 422 && result.fieldErrors) {
          setServerErrors(result.fieldErrors);
          return;
        }
        setAuthError(result.message);
        return;
      }

      if (result.data.access_token) {
        toast.success("Akun berhasil dibuat!");
        router.push("/ruang-paham");
        router.refresh();
        return;
      }

      toast.success("Akun berhasil dibuat, silakan masuk");
      router.push("/login");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col">
      <h1 className="text-center text-[38px] leading-tight font-bold text-[#111827]">
        Sign Up
      </h1>
      <p className="mt-1 mb-5 text-center text-[15px] text-[#94a3b8]">
        Create your account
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
          <label htmlFor="register-name" className="sr-only">
            Nama Lengkap
          </label>
          <div
            className={cn(
              "flex h-[58px] items-center rounded-xl border bg-[#f5f7fa] px-4 shadow-[0_2px_4px_rgba(0,0,0,0.04)] transition focus-within:bg-white",
              nameError
                ? "border-red-500 focus-within:border-red-500"
                : "border-[#cfd5df] focus-within:border-[#2563eb]"
            )}
          >
            <User className="mr-3 h-[18px] w-[18px] shrink-0 text-[#6b7280]" />
            <input
              id="register-name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Nama Lengkap"
              value={name}
              disabled={isSubmitting}
              aria-invalid={Boolean(nameError)}
              aria-describedby={nameError ? "register-name-error" : undefined}
              onChange={(event) => {
                setName(event.target.value);
                clearServerFieldError("name");
              }}
              onBlur={() => setTouched((prev) => ({ ...prev, name: true }))}
              className="w-full bg-transparent text-[14px] text-[#374151] placeholder-[#6b7280] outline-none disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>
          {nameError && (
            <p id="register-name-error" className="mt-1 text-sm text-red-600">
              {nameError}
            </p>
          )}
        </div>

        <div className="mb-3">
          <label htmlFor="register-email" className="sr-only">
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
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="Email"
              value={email}
              disabled={isSubmitting}
              aria-invalid={Boolean(emailError)}
              aria-describedby={emailError ? "register-email-error" : undefined}
              onChange={(event) => {
                setEmail(event.target.value);
                setEmailConflict(false);
                clearServerFieldError("email");
              }}
              onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
              className="w-full bg-transparent text-[14px] text-[#374151] placeholder-[#6b7280] outline-none disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>
          {emailError && (
            <p id="register-email-error" className="mt-1 text-sm text-red-600">
              {emailError}
              {emailConflict && (
                <>
                  {" "}
                  <Link
                    href="/login"
                    className="font-semibold text-[#2563eb] hover:underline"
                  >
                    Masuk
                  </Link>
                </>
              )}
            </p>
          )}
        </div>

        <div className="mb-3">
          <PasswordInput
            id="register-password"
            name="password"
            label="Password"
            placeholder="Password (min. 8 karakter)"
            autoComplete="new-password"
            value={password}
            disabled={isSubmitting}
            error={passwordError}
            onChange={(event) => {
              setPassword(event.target.value);
              clearServerFieldError("password");
            }}
            onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
          />
          <PasswordStrengthChecklist password={password} />
        </div>

        <div className="mb-5">
          <PasswordInput
            id="register-confirm-password"
            name="confirmPassword"
            label="Konfirmasi Password"
            placeholder="Konfirmasi Password"
            autoComplete="new-password"
            value={confirmPassword}
            disabled={isSubmitting}
            error={confirmError}
            onChange={(event) => setConfirmPassword(event.target.value)}
            onBlur={() =>
              setTouched((prev) => ({ ...prev, confirmPassword: true }))
            }
          />
        </div>

        <button
          type="submit"
          disabled={!isFormValid || isSubmitting}
          aria-busy={isSubmitting}
          className="flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-[8px] bg-[#2962ff] text-[18px] font-semibold text-white transition hover:bg-[#1f54e8] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Memproses...</span>
            </>
          ) : (
            "Daftar"
          )}
        </button>
      </form>

      <p className="mt-5 text-center text-xs font-medium text-[#111827]">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-[#2563eb] hover:underline"
        >
          Login
        </Link>
      </p>
    </div>
  );
}
