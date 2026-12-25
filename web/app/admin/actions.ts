"use server";

import { cookies } from "next/headers";
import { redirect, RedirectType } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  demoPassword,
  endDemoSession,
  hasDemoSession,
  startDemoSession,
  updateDemoStatus,
} from "@/lib/admin/demo";
import { adminLoginSchema, adminStatusSchema } from "@/lib/schemas/admin";
import {
  ADMIN_COOKIE,
  createAdminClient,
  getAdminClient,
} from "@/lib/supabase/admin";

export async function loginAdmin(input: FormData) {
  if (!(input instanceof FormData)) return "Periksa password admin.";
  const parsed = adminLoginSchema.safeParse({ password: input.get("password") });
  if (!parsed.success) return "Periksa password admin.";

  const password = demoPassword();
  if (password) {
    if (parsed.data.password !== password) return "Password admin salah.";
    await startDemoSession();
    redirect("/admin", RedirectType.replace);
  }

  const email = process.env.PAHAMIN_ADMIN_EMAIL?.trim();
  if (!email) return "Akun admin belum dikonfigurasi.";

  const client = createAdminClient();
  const { data, error } = await client.auth.signInWithPassword({
    email,
    password: parsed.data.password,
  });
  if (error || !data.session) {
    return error?.status === 429
      ? "Terlalu banyak percobaan. Coba lagi nanti."
      : "Password admin salah.";
  }

  const authedClient = createAdminClient(data.session.access_token);
  const access = await authedClient.rpc("akses_admin");
  if (access.data !== true) {
    const result = await authedClient.auth.signOut({ scope: "local" });
    if (result.error) console.error("Gagal mengakhiri sesi", result.error.code);
    return access.error
      ? "Gagal memeriksa akses admin."
      : "Akun ini belum memiliki akses admin.";
  }

  (await cookies()).set(ADMIN_COOKIE, data.session.access_token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/admin",
    maxAge: data.session.expires_in,
  });
  redirect("/admin", RedirectType.replace);
}

export async function logoutAdmin() {
  await endDemoSession();
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE)?.value;
  store.set(ADMIN_COOKIE, "", { path: "/admin", maxAge: 0 });
  if (
    token &&
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    const { error } = await createAdminClient(token).auth.signOut({
      scope: "local",
    });
    if (error) console.error("Gagal mengakhiri sesi admin", error.code);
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
