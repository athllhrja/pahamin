import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export interface AuthenticatedServerUser {
  id: string;
  email: string;
  displayName: string;
}

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch (error) {
            console.error("gagal menulis cookie dari server component", error);
          }
        },
      },
    }
  );
}

export function extractDisplayName(
  metadata: unknown,
  email: string | undefined
): string {
  const record =
    typeof metadata === "object" && metadata !== null
      ? (metadata as Record<string, unknown>)
      : {};
  if (typeof record.full_name === "string" && record.full_name.trim()) {
    return record.full_name;
  }
  if (typeof record.username === "string" && record.username.trim()) {
    return record.username;
  }
  return email?.split("@")[0] ?? "Mahasiswa";
}

export async function getAuthenticatedServerUser(): Promise<{
  supabase: Awaited<ReturnType<typeof createClient>>;
  user: AuthenticatedServerUser | null;
}> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (error || !claims || typeof claims.sub !== "string") {
    return { supabase, user: null };
  }

  const email = typeof claims.email === "string" ? claims.email : "";
  return {
    supabase,
    user: {
      id: claims.sub,
      email,
      displayName: extractDisplayName(claims.user_metadata, email || undefined),
    },
  };
}