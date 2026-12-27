"use server";

import { cookies, headers } from "next/headers";
import { redirect, RedirectType } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  demoPassword,
  endDemoSession,
  hasDemoSession,
  startDemoSession,
  updateDemoMaintenance,
  updateDemoStatus,
} from "@/lib/admin/demo";
import { clearMaintenanceCache } from "@/lib/admin/maintenance";
import {
  clearAdminLoginFailures,
  isAdminLoginRateLimited,
  recordAdminLoginFailure,
  timingSafeSecretEqual,
} from "@/lib/admin/rate-limit";
import {
  adminLoginSchema,
  adminMaintenanceSchema,
  adminStatusSchema,
} from "@/lib/schemas/admin";
import {
  ADMIN_COOKIE,
  ADMIN_COOKIE_OPTIONS,
  createAdminClient,
  getAdminClient,
  isConfiguredAdminEmail,
  verifyAdminToken,
} from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

async function resolveAdminClientKey(): Promise<string> {
  const headerStore = await headers();
  const forwardedFor = headerStore.get("x-forwarded-for");
  const firstIp = forwardedFor?.split(",")[0]?.trim();
  const realIp = headerStore.get("x-real-ip")?.trim();
  return firstIp || realIp || "unknown";
}

export async function loginAdmin(input: FormData) {
  if (!(input instanceof FormData)) return "Periksa password admin.";
  const parsed = adminLoginSchema.safeParse({ password: input.get("password") });
  if (!parsed.success) return "Periksa password admin.";

  const clientKey = await resolveAdminClientKey();
  if (isAdminLoginRateLimited(clientKey)) {
    return "Terlalu banyak percobaan gagal. Coba lagi dalam beberapa menit.";
  }

  const password = demoPassword();
  if (password) {
    if (!timingSafeSecretEqual(parsed.data.password, password)) {
      recordAdminLoginFailure(clientKey);
      return "Password admin salah.";
    }
    clearAdminLoginFailures(clientKey);
    await startDemoSession();
    redirect("/admin", RedirectType.replace);
  }

  const email = process.env.PAHAMIN_ADMIN_EMAIL?.trim();
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!email || !supabaseUrl || !supabaseAnonKey) {
    return "Akun admin belum dikonfigurasi.";
  }

  const client = createAdminClient();
  const { data, error } = await client.auth.signInWithPassword({
    email,
    password: parsed.data.password,
  });
  if (error || !data.session) {
    recordAdminLoginFailure(clientKey);
    return error?.status === 429
      ? "Terlalu banyak percobaan. Coba lagi nanti."
      : "Password admin salah.";
  }

  const authedClient = createAdminClient(data.session.access_token);
  const access = await authedClient.rpc("akses_admin");
  if (access.data !== true) {
    recordAdminLoginFailure(clientKey);
    const result = await authedClient.auth.signOut({ scope: "local" });
    if (result.error) console.error("Gagal mengakhiri sesi", result.error.code);
    return access.error
      ? "Gagal memeriksa akses admin."
      : "Akun ini belum memiliki akses admin.";
  }

  clearAdminLoginFailures(clientKey);
  (await cookies()).set(ADMIN_COOKIE, data.session.access_token, {
    ...ADMIN_COOKIE_OPTIONS,
    maxAge: data.session.expires_in,
  });
  redirect("/admin", RedirectType.replace);
}

export async function establishAdminSessionFromLogin(): Promise<boolean> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (
    !supabaseUrl ||
    !supabaseAnonKey ||
    !process.env.PAHAMIN_ADMIN_EMAIL?.trim()
  ) {
    return false;
  }
  try {
    const supabase = await createClient();
    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError || !isConfiguredAdminEmail(userData.user?.email)) {
      return false;
    }
    const { data: sessionData } = await supabase.auth.getSession();
    const session = sessionData.session;
    if (!session?.access_token) {
      return false;
    }
    const verified = await verifyAdminToken(session.access_token);
    if (!verified) {
      return false;
    }
    (await cookies()).set(ADMIN_COOKIE, session.access_token, {
      ...ADMIN_COOKIE_OPTIONS,
      maxAge: session.expires_in,
    });
    return true;
  } catch (error: unknown) {
    console.error("Gagal menyelaraskan sesi admin saat masuk", error);
    return false;
  }
}

export async function logoutAdmin() {
  await endDemoSession();
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE)?.value;
  store.set(ADMIN_COOKIE, "", { path: "/", maxAge: 0 });
  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    if (token) {
      const { error } = await createAdminClient(token).auth.signOut({
        scope: "local",
      });
      if (error) console.error("Gagal mengakhiri sesi admin", error.code);
    }
    try {
      const ssrClient = await createClient();
      const { error: ssrError } = await ssrClient.auth.signOut({
        scope: "local",
      });
      if (ssrError) console.error("Gagal mengakhiri sesi SSR admin", ssrError.code);
    } catch (error: unknown) {
      console.error("Gagal membersihkan sesi SSR admin", error);
    }
  }
  redirect("/", RedirectType.replace);
}

export async function updateFeedbackStatus(input: unknown) {
  const parsed = adminStatusSchema.safeParse(input);
  if (!parsed.success) return "Status laporan tidak valid.";
  if (await hasDemoSession()) {
    const message = updateDemoStatus(parsed.data.id, parsed.data.status);
    revalidatePath("/admin");
    return message;
  }
  const client = await getAdminClient();
  if (!client) return "Sesi admin berakhir. Silakan masuk kembali.";

  const { error } = await client.rpc("ubah_status_admin", {
    p_id: parsed.data.id,
    p_status: parsed.data.status,
  });
  if (error) {
    console.error("Gagal memperbarui laporan", error.code);
    return "Status gagal disimpan. Coba lagi.";
  }
  revalidatePath("/admin");
  return null;
}

export async function updateMaintenanceSettings(input: unknown) {
  const parsed = adminMaintenanceSchema.safeParse(input);
  if (!parsed.success) {
    return parsed.error.issues[0]?.message ?? "Pengaturan pemeliharaan tidak valid.";
  }
  if (await hasDemoSession()) {
    updateDemoMaintenance(parsed.data.aktif, parsed.data.pesan);
    clearMaintenanceCache();
    revalidatePath("/admin");
    revalidatePath("/maintenance");
    return null;
  }
  const client = await getAdminClient();
  if (!client) return "Sesi admin berakhir. Silakan masuk kembali.";

  const { error } = await client.rpc("ubah_maintenance_admin", {
    p_aktif: parsed.data.aktif,
    p_pesan: parsed.data.pesan,
  });
  if (error) {
    console.error("Gagal memperbarui mode pemeliharaan", error.code);
    return "Pengaturan pemeliharaan gagal disimpan. Pastikan migrasi SQL terbaru sudah dijalankan.";
  }
  clearMaintenanceCache();
  revalidatePath("/admin");
  revalidatePath("/maintenance");
  return null;
}
