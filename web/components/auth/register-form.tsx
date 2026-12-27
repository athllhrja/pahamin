"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, User } from "lucide-react";
import { toast } from "sonner";
import {
  AuthErrorAlert,
  AuthField,
  AuthSubmitButton,
} from "@/components/auth/auth-field";
import { PasswordStrengthChecklist } from "@/components/auth/PasswordStrengthChecklist";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { registerUser } from "@/lib/authApi";
import { POST_LOGIN_NEW_SESSION_PATH } from "@/lib/schemas/auth";
import {
  isPasswordValid,
  validateEmail,
  validateFullName,
  validatePasswordMatch,
} from "@/lib/validators";

export function RegisterForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [touched, setTouched] = useState({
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
      if (!(field in prev)) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const nameError = serverErrors.name ?? (touched.name ? validateFullName(name) : null);
  const emailError = serverErrors.email ?? (touched.email ? validateEmail(email) : null);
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

  const markAllTouched = () =>
    setTouched({ name: true, email: true, password: true, confirmPassword: true });

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting || !isFormValid) {
      markAllTouched();
      return;
    }

    setServerErrors({});
    setEmailConflict(false);
    setAuthError(null);
    setIsSubmitting(true);

    try {
      const result = await registerUser({ name: name.trim(), email: email.trim(), password });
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
        toast.success("Akun berhasil dibuat! Selamat datang di PahaMIn.");
        router.push(POST_LOGIN_NEW_SESSION_PATH);
        router.refresh();
        return;
      }
      toast.success("Akun berhasil dibuat, silakan masuk");
      router.push("/login");
    } catch (err) {
      console.error("gagal menghubungi layanan pendaftaran", err);
      setAuthError("Gagal menghubungi layanan autentikasi. Coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="ui-enter flex flex-col">
      <h1 className="text-center text-[38px] leading-tight font-bold text-[#111827]">Daftar</h1>
      <p className="mt-1 mb-5 text-center text-[15px] text-[#94a3b8]">Buat akun PahaMIn baru</p>
      <AuthErrorAlert message={authError} />
      <form onSubmit={handleSubmit} noValidate className="flex flex-col">
        <AuthField
          id="register-name"
          name="name"
          autoComplete="name"
          label="Nama Lengkap"
          placeholder="Nama Lengkap"
          value={name}
          disabled={isSubmitting}
          error={nameError}
          icon={<User className="mr-3 h-[18px] w-[18px] shrink-0 text-[#6b7280]" />}
          onChange={(value) => { setName(value); clearServerFieldError("name"); }}
          onBlur={() => setTouched((prev) => ({ ...prev, name: true }))}
        />
        <AuthField
          id="register-email"
          name="email"
          type="email"
          autoComplete="email"
          label="Email"
          placeholder="Email"
          value={email}
          disabled={isSubmitting}
          error={emailError}
          icon={<Mail className="mr-3 h-[18px] w-[18px] shrink-0 text-[#6b7280]" />}
          onChange={(value) => { setEmail(value); setEmailConflict(false); clearServerFieldError("email"); }}
          onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
          errorChildren={emailConflict ? (
            <> <Link href="/login" className="font-semibold text-[#2563eb] hover:underline">Masuk</Link></>
          ) : undefined}
        />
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
            onChange={(event) => { setPassword(event.target.value); clearServerFieldError("password"); }}
            onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
          />
          <PasswordStrengthChecklist password={password} />
        </div>
        <div className="mb-4">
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
            onBlur={() => setTouched((prev) => ({ ...prev, confirmPassword: true }))}
          />
        </div>
        <AuthSubmitButton disabled={!isFormValid || isSubmitting} isSubmitting={isSubmitting} idleLabel="Daftar" loadingLabel="Loading..." />
      </form>
      <p className="mt-5 text-center text-xs font-medium text-[#111827]">
        Sudah punya akun? <Link href="/login" className="font-semibold text-[#2563eb] hover:underline">Login</Link>
      </p>
    </div>
  );
}
