import "server-only";

import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "pahamin-admin";

export const ADMIN_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  path: "/",
};

export function isConfiguredAdminEmail(email?: string | null): boolean {
  const expected = process.env.PAHAMIN_ADMIN_EMAIL?.trim().toLowerCase();
  return Boolean(expected && email && email.trim().toLowerCase() === expected);
}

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

export async function verifyAdminToken(token: string) {
  const email = process.env.PAHAMIN_ADMIN_EMAIL?.trim().toLowerCase();
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!token || !email || !supabaseUrl || !supabaseAnonKey) {
    return null;
  }

  const client = createAdminClient(token);
  const [userResult, access] = await Promise.all([
    client.auth.getUser(token),
    client.rpc("akses_admin"),
  ]);
  if (
    userResult.error ||
    !isConfiguredAdminEmail(userResult.data.user?.email)
  ) {
    return null;
  }

  if (access.error) console.error("Pemeriksaan admin gagal", access.error.code);
  return access.data === true ? { client, token } : null;
}

export async function getAdminSession() {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!token) return null;
  return verifyAdminToken(token);
}

export async function getAdminClient() {
  const session = await getAdminSession();
  return session?.client ?? null;
}
