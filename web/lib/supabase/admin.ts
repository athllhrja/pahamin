import "server-only";

import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "pahamin-admin";

export function createAdminClient(token?: string) {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
      global: token
        ? { headers: { Authorization: `Bearer ${token}` } }
        : undefined,
    }
  );
}

export async function getAdminSession() {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  const email = process.env.PAHAMIN_ADMIN_EMAIL?.trim().toLowerCase();
  if (!token || !email) return null;

  const client = createAdminClient(token);
  const [userResult, access] = await Promise.all([
    client.auth.getUser(token),
    client.rpc("akses_admin"),
  ]);
  if (
    userResult.error ||
    userResult.data.user?.email?.toLowerCase() !== email
  ) {
    return null;
  }

  if (access.error) console.error("Pemeriksaan admin gagal", access.error.code);
  return access.data === true ? { client, token } : null;
}

export async function getAdminClient() {
  const session = await getAdminSession();
  return session?.client ?? null;
}
