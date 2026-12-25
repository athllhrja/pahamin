"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { addDemoUser, deleteDemoUser, hasDemoSession } from "@/lib/admin/demo";
import { adminUserSchema } from "@/lib/schemas/admin";
import { getAdminClient } from "@/lib/supabase/admin";

async function manageUser(
  input: { action: "create" | "delete" } & Record<string, string>
) {
  const client = await getAdminClient();
  if (!client) return "Sesi admin berakhir. Silakan masuk kembali.";
  const { data, error } = await client.functions.invoke("admin-pengguna", {
    body: input,
  });
  const result = z.object({ message: z.string().nullable() }).safeParse(data);
  if (error || !result.success) {
    console.error("Gagal mengelola pengguna", error?.name);
    return "Layanan pengelolaan pengguna tidak tersedia.";
  }
  return result.data.message;
}

export async function createUser(input: FormData) {
  if (!(input instanceof FormData)) return "Data pengguna tidak valid.";
  const parsed = adminUserSchema.safeParse(Object.fromEntries(input));
  if (!parsed.success) return "Data pengguna tidak valid.";
  const message = (await hasDemoSession())
    ? addDemoUser(parsed.data)
    : await manageUser({ action: "create", ...parsed.data });
  if (!message) revalidatePath("/admin");
  return message;
}

export async function deleteUser(input: string) {
  const parsed = z.uuid().safeParse(input);
  if (!parsed.success) return "ID pengguna tidak valid.";
  const message = (await hasDemoSession())
    ? deleteDemoUser(parsed.data)
    : await manageUser({ action: "delete", id: parsed.data });
  if (!message) revalidatePath("/admin");
  return message;
}
