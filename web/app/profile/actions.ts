"use server";

import { revalidatePath } from "next/cache";
import { deleteAccountSchema } from "@/lib/schemas/auth";
import { createClient } from "@/lib/supabase/server";

export async function invokeDeleteSelfAccount(
  confirmation: string
): Promise<{ ok: boolean; message?: string }> {
  const parsed = deleteAccountSchema.safeParse({ confirmation });
  if (!parsed.success) {
    return {
      ok: false,
      message:
        parsed.error.issues[0]?.message ??
        "Ketik HAPUS AKUN untuk mengonfirmasi penghapusan akun.",
    };
  }
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return {
      ok: false,
      message: "Penghapusan akun tidak tersedia dalam mode demo.",
    };
  }
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();
    if (userError || !user) {
      return {
        ok: false,
        message: "Sesi login Anda telah berakhir. Silakan masuk kembali.",
      };
    }
    const {
      data: { session },
    } = await supabase.auth.getSession();
    const headers = session?.access_token
      ? { Authorization: `Bearer ${session.access_token}` }
      : undefined;
    const { data, error } = await supabase.functions.invoke("hapus-akun-mandiri", {
      body: { confirmation: parsed.data.confirmation },
      headers,
    });
    if (error) {
      let message = "Gagal menghapus akun secara permanen. Silakan coba lagi.";
      const context = (error as { context?: Response }).context;
      if (context && typeof context.json === "function") {
        const body = await context.json().catch(() => null);
        if (body && typeof body.message === "string" && body.message) {
          message = body.message;
        }
      }
      return { ok: false, message };
    }
    const payload =
      data && typeof data === "object"
        ? (data as { ok?: unknown; message?: unknown })
        : null;
    if (payload?.ok !== true) {
      return {
        ok: false,
        message:
          typeof payload?.message === "string" && payload.message
            ? payload.message
            : "Gagal menghapus akun secara permanen.",
      };
    }
    await supabase.auth.signOut().catch(() => null);
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (err) {
    console.error("kendala penghapusan akun", err);
    return {
      ok: false,
      message: "Terjadi kendala saat menghubungi layanan penghapusan akun.",
    };
  }
}
