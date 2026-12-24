import { createClient } from "@/lib/supabase/client";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponseData {
  access_token: string;
  token_type: string;
  user: AuthUser;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface RegisterResponseData {
  message: string;
  access_token?: string;
  token_type?: string;
  user?: AuthUser;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  token: string;
  code?: string;
  new_password: string;
}

export interface MessageResponseData {
  message: string;
}

export type AuthApiResult<T> =
  | { ok: true; status: number; data: T }
  | {
      ok: false;
      status: number;
      message: string;
      fieldErrors?: Record<string, string>;
      isNetworkError?: boolean;
    };

const NETWORK_ERROR_MESSAGE = "Tidak dapat terhubung ke server";
const SUPABASE_CONFIG_ERROR =
  "Konfigurasi NEXT_PUBLIC_SUPABASE_URL atau NEXT_PUBLIC_SUPABASE_ANON_KEY belum diisi.";

function hasSupabaseConfig(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

function isNetworkAuthError(error: { name?: string; status?: number }): boolean {
  return error.name === "AuthRetryableFetchError" || error.status === 0;
}

async function touchUserProfile(userId: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("profil_pengguna")
    .update({ diperbarui_pada: new Date().toISOString() })
    .eq("user_id", userId);
  if (error) {
    console.error("Gagal menyinkronkan profil pengguna:", error);
  }
}

export async function loginWithEmail(
  payload: LoginPayload
): Promise<AuthApiResult<LoginResponseData>> {
  if (!hasSupabaseConfig()) {
    return { ok: false, status: 500, message: SUPABASE_CONFIG_ERROR };
  }

  try {
    const supabase = createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: payload.email,
      password: payload.password,
    });

    if (error || !data.user) {
      if (error && isNetworkAuthError(error)) {
        return {
          ok: false,
          status: 0,
          message: NETWORK_ERROR_MESSAGE,
          isNetworkError: true,
        };
      }
      if (error?.status === 429) {
        return {
          ok: false,
          status: 429,
          message: "Terlalu banyak percobaan, coba lagi nanti",
        };
      }
      return {
        ok: false,
        status: 401,
        message: "Email atau password salah",
      };
    }

    await touchUserProfile(data.user.id);

    const displayName =
      typeof data.user.user_metadata?.full_name === "string"
        ? data.user.user_metadata.full_name
        : (data.user.email ?? payload.email);

    return {
      ok: true,
      status: 200,
      data: {
        access_token: data.session?.access_token ?? "",
        token_type: "bearer",
        user: {
          id: data.user.id,
          name: displayName,
          email: data.user.email ?? payload.email,
        },
      },
    };
  } catch (error: unknown) {
    console.error("Gagal menghubungi layanan login:", error);
    return {
      ok: false,
      status: 0,
      message: NETWORK_ERROR_MESSAGE,
      isNetworkError: true,
    };
  }
}

export async function registerUser(
  payload: RegisterPayload
): Promise<AuthApiResult<RegisterResponseData>> {
  if (!hasSupabaseConfig()) {
    return { ok: false, status: 500, message: SUPABASE_CONFIG_ERROR };
  }

  try {
    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email: payload.email,
      password: payload.password,
      options: {
        data: {
          full_name: payload.name,
          username: payload.name,
        },
      },
    });

    if (error || !data.user) {
      if (error && isNetworkAuthError(error)) {
        return {
          ok: false,
          status: 0,
          message: NETWORK_ERROR_MESSAGE,
          isNetworkError: true,
        };
      }
      if (error?.code === "user_already_exists") {
        return {
          ok: false,
          status: 409,
          message: "Email sudah terdaftar",
        };
      }
      if (
        error?.status === 429 ||
        error?.code === "over_email_send_rate_limit"
      ) {
        return {
          ok: false,
          status: 429,
          message: "Terlalu banyak percobaan, coba lagi nanti",
        };
      }
      if (error?.code === "weak_password") {
        return {
          ok: false,
          status: 422,
          message: "Password tidak memenuhi syarat.",
          fieldErrors: {
            password: "Password tidak memenuhi syarat keamanan.",
          },
        };
      }
      return {
        ok: false,
        status: error?.status ?? 400,
        message: error?.message ?? "Pendaftaran gagal diproses.",
      };
    }

    if (data.session) {
      await touchUserProfile(data.user.id);

      return {
        ok: true,
        status: 201,
        data: {
          message: "Akun berhasil dibuat!",
          access_token: data.session.access_token,
          token_type: "bearer",
          user: {
            id: data.user.id,
            name: payload.name,
            email: data.user.email ?? payload.email,
          },
        },
      };
    }

    return {
      ok: true,
      status: 201,
      data: {
        message: "Akun berhasil dibuat, silakan masuk",
        user: {
          id: data.user.id,
          name: payload.name,
          email: data.user.email ?? payload.email,
        },
      },
    };
  } catch (error: unknown) {
    console.error("Gagal menghubungi layanan pendaftaran:", error);
    return {
      ok: false,
      status: 0,
      message: NETWORK_ERROR_MESSAGE,
      isNetworkError: true,
    };
  }
}

export async function requestForgotPassword(
  payload: ForgotPasswordPayload
): Promise<AuthApiResult<MessageResponseData>> {
  if (!hasSupabaseConfig()) {
    return { ok: false, status: 500, message: SUPABASE_CONFIG_ERROR };
  }

  try {
    const supabase = createClient();
    const redirectTo = `${window.location.origin}/reset-password`;
    const { error } = await supabase.auth.resetPasswordForEmail(payload.email, {
      redirectTo,
    });
    if (error) {
      console.error("Permintaan reset password mengembalikan error:", error);
    }

    return {
      ok: true,
      status: 200,
      data: {
        message: "Jika email terdaftar, tautan reset telah dikirim.",
      },
    };
  } catch (error: unknown) {
    console.error("Gagal menghubungi layanan reset password:", error);
    return {
      ok: false,
      status: 0,
      message: NETWORK_ERROR_MESSAGE,
      isNetworkError: true,
    };
  }
}

export async function resetPasswordWithToken(
  payload: ResetPasswordPayload
): Promise<AuthApiResult<MessageResponseData>> {
  if (!hasSupabaseConfig()) {
    return { ok: false, status: 500, message: SUPABASE_CONFIG_ERROR };
  }

  try {
    const supabase = createClient();

    if (payload.code) {
      const { error: codeError } = await supabase.auth.exchangeCodeForSession(
        payload.code
      );
      if (codeError) {
        console.error("Gagal menukar kode recovery password:", codeError);
        return {
          ok: false,
          status: 401,
          message: "Tautan sudah kedaluwarsa, minta tautan baru",
        };
      }
    } else if (payload.token && payload.token !== "session") {
      const { error: verifyError } = await supabase.auth.verifyOtp({
        token_hash: payload.token,
        type: "recovery",
      });
      if (verifyError) {
        console.error("Gagal memverifikasi token recovery:", verifyError);
        return {
          ok: false,
          status: 401,
          message: "Tautan sudah kedaluwarsa, minta tautan baru",
        };
      }
    }

    const { error } = await supabase.auth.updateUser({
      password: payload.new_password,
    });

    if (error) {
      if (isNetworkAuthError(error)) {
        return {
          ok: false,
          status: 0,
          message: NETWORK_ERROR_MESSAGE,
          isNetworkError: true,
        };
      }
      return {
        ok: false,
        status: error.status ?? 401,
        message: "Tautan sudah kedaluwarsa, minta tautan baru",
      };
    }

    return {
      ok: true,
      status: 200,
      data: { message: "Password berhasil diubah" },
    };
  } catch (error: unknown) {
    console.error("Gagal memproses reset password:", error);
    return {
      ok: false,
      status: 0,
      message: NETWORK_ERROR_MESSAGE,
      isNetworkError: true,
    };
  }
}

export async function logoutUser(): Promise<void> {
  if (!hasSupabaseConfig()) {
    return;
  }

  try {
    const supabase = createClient();
    const { error } = await supabase.auth.signOut({ scope: "local" });
    if (error) {
      console.error("Gagal membersihkan sesi lokal:", error);
    }
  } catch (error: unknown) {
    console.error("Gagal membersihkan sesi lokal:", error);
  }
}
