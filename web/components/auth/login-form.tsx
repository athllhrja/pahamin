"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Mail } from "lucide-react";
import { toast } from "sonner";
import { establishAdminSessionFromLogin } from "@/app/admin/actions";
import {
  AuthErrorAlert,
  AuthField,
  AuthSubmitButton,
} from "@/components/auth/auth-field";
import { SocialAuthButtons } from "@/components/auth/social-auth-buttons";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { loginWithEmail } from "@/lib/authApi";
import {
  buildOAuthCallbackUrl,
  resolvePostAuthDestination,
  type OAuthProvider,
} from "@/lib/schemas/auth";
import { createClient } from "@/lib/supabase/client";
import { validateEmail, validateRequiredPassword } from "@/lib/validators";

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
    if (nextEmailError || nextPasswordError) return;

    setIsSubmitting(true);
    try {
      const result = await loginWithEmail({ email: email.trim(), password });
      if (!result.ok) {
        if (result.status === 401) setAuthError("Email atau password salah");
        else if (result.status === 429) setAuthError("Terlalu banyak percobaan, coba lagi nanti");
        else if (result.isNetworkError) setAuthError("Tidak dapat terhubung ke server");
        else setAuthError(result.message);
        return;
      }

      const isAdmin = await establishAdminSessionFromLogin();
      if (isAdmin) {
        toast.success("Berhasil masuk sebagai Admin!");
        router.replace("/admin");
        router.refresh();
        return;
      }

      toast.success("Berhasil masuk ke PahaMIn!");
      router.replace(resolvePostAuthDestination(searchParams.get("next")));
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
      const redirectTo = buildOAuthCallbackUrl(window.location.origin, searchParams.get("next"));
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo,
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
    <div className="ui-enter flex flex-col">
      <h1 className="text-center text-[38px] leading-tight font-bold text-[#111827]">Masuk</h1>
      <p className="mt-1 mb-5 text-center text-[15px] text-[#94a3b8]">Selamat datang kembali!</p>

      <AuthErrorAlert message={authError} />

      <form onSubmit={handleSubmit} noValidate className="flex flex-col">
        <AuthField
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          label="Email"
          placeholder="Email"
          value={email}
          disabled={isSubmitting}
          error={emailError}
          icon={<Mail className="mr-3 h-[18px] w-[18px] shrink-0 text-[#6b7280]" />}
          onChange={(nextValue) => {
            setEmail(nextValue);
            if (emailError) setEmailError(validateEmail(nextValue));
          }}
        />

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
              if (passwordError) setPasswordError(validateRequiredPassword(nextValue));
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
            <span>Ingat saya</span>
          </label>
          <Link href="/forgot-password" className="text-[13px] font-medium text-[#2563eb] hover:underline">
            Lupa password?
          </Link>
        </div>

        <AuthSubmitButton
          disabled={isSubmitting}
          isSubmitting={isSubmitting}
          idleLabel="Masuk"
          loadingLabel="Memproses..."
        />
      </form>

      <p className="mt-4 text-center text-xs text-[#4b5563]">
        Belum punya akun?{" "}
        <Link href="/register" className="font-semibold text-[#2563eb] hover:underline">
          Daftar
        </Link>
      </p>

      <div className="mt-5 mb-4 text-center text-[14px] text-[#4b5563]">atau lanjutkan dengan</div>

      <SocialAuthButtons onSelectProvider={(provider) => void handleOAuth(provider)} />
    </div>
  );
}
