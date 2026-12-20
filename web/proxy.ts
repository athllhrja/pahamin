import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@backend/types/database";
import { getPublicConfig, PRIVATE_PATHS } from "@backend/config";
import { contentSecurityPolicy } from "@/lib/security";
import { supabaseFetch } from "@backend/supabase/fetch";

export async function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const policy = contentSecurityPolicy(nonce);
  const headers = new Headers(request.headers);
  headers.set("x-nonce", nonce);
  headers.set("Content-Security-Policy", policy);
  let response = NextResponse.next({ request: { headers } });
  const privatePage = PRIVATE_PATHS.some((path) => request.nextUrl.pathname === path || request.nextUrl.pathname.startsWith(path + "/"));
  const hasSession = request.cookies.getAll().some((cookie) => cookie.name.startsWith("sb-"));
  if (privatePage || hasSession) {
    if (!hasSession) response = NextResponse.redirect(new URL("/masuk", request.url));
    else {
      try {
        const { url, key } = getPublicConfig();
        const client = createServerClient<Database>(url, key, {
          cookieOptions: { sameSite: "lax", path: "/", httpOnly: true },
          global: { fetch: supabaseFetch },
          cookies: {
            getAll: () => request.cookies.getAll(),
            setAll: (values) => {
              values.forEach(({ name, value }) => request.cookies.set(name, value));
              headers.set("cookie", request.cookies.toString());
              response = NextResponse.next({ request: { headers } });
              values.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
            },
          },
        });
        const { data, error } = await client.auth.getUser();
        if (error && error.status && error.status >= 500) throw error;
        const active = data.user ? await client.rpc("sesi_aktif") : null;
        if (active?.error) throw active.error;
        if (privatePage && (!data.user || !active?.data)) {
          const redirect = NextResponse.redirect(new URL("/masuk", request.url));
          response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
          response = redirect;
        }
      } catch {
        console.error({ code: "SESSION_UNAVAILABLE" });
        if (privatePage) response = new NextResponse("Layanan akun belum tersedia. Periksa konfigurasi Supabase lalu muat ulang.", { status: 503 });
      }
    }
  }
  response.headers.set("Content-Security-Policy", policy);
  response.headers.set("Cache-Control", "no-store");
  return response;
}
export const config = { matcher: ["/((?!api/|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"] };
