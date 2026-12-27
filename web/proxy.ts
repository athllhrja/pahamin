import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { DEMO_COOKIE, hasValidDemoToken } from "@/lib/admin/demo";
import { getMaintenanceStatus } from "@/lib/admin/maintenance";
import { POST_LOGIN_NEW_SESSION_PATH } from "@/lib/schemas/auth";
import { ADMIN_COOKIE, verifyAdminToken } from "@/lib/supabase/admin";

const PROTECTED_PREFIXES = [
  "/ruang-paham",
  "/matrix",
  "/tugas",
  "/mata-kuliah",
  "/kalender",
  "/produktivitas",
  "/riwayat-aktivitas",
  "/profile",
  "/profil",
  "/settings",
  "/pengaturan",
  "/bantuan",
];

const AUTH_PATHS = ["/login", "/register", "/forgot-password", "/masuk", "/daftar"];
const MAINTENANCE_BYPASS_PREFIXES = ["/admin", "/maintenance", "/api"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/masuk") {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  if (pathname === "/daftar") {
    return NextResponse.redirect(new URL("/register", request.url));
  }

  const bypassMaintenance = MAINTENANCE_BYPASS_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (!bypassMaintenance) {
    const maintenance = await getMaintenanceStatus();
    if (maintenance.aktif) {
      const hasDemoAdmin = hasValidDemoToken(request.cookies.get(DEMO_COOKIE)?.value);
      const adminToken = request.cookies.get(ADMIN_COOKIE)?.value;
      const isVerifiedAdmin =
        hasDemoAdmin || (adminToken ? Boolean(await verifyAdminToken(adminToken)) : false);
      if (!isVerifiedAdmin) {
        return NextResponse.redirect(new URL("/maintenance", request.url));
      }
    }
  }

  let supabaseResponse = NextResponse.next({ request });

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  const isAuthPage = AUTH_PATHS.includes(pathname);
  const isGetNavigation =
    request.method === "GET" && !request.headers.has("next-action");

  if (isAuthPage && !isGetNavigation) {
    return NextResponse.next({ request });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return supabaseResponse;
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  const { data, error } = await supabase.auth.getClaims();
  const isAuthenticated = !error && Boolean(data?.claims?.sub);

  if (isProtected && !isAuthenticated) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isAuthPage && isAuthenticated && isGetNavigation) {
    const adminToken = request.cookies.get(ADMIN_COOKIE)?.value;
    const isAdmin = adminToken ? Boolean(await verifyAdminToken(adminToken)) : false;
    return NextResponse.redirect(
      new URL(isAdmin ? "/admin" : POST_LOGIN_NEW_SESSION_PATH, request.url)
    );
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
