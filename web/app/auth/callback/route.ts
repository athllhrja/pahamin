import { NextResponse, type NextRequest } from "next/server";
import { resolvePostAuthDestination } from "@/lib/schemas/auth";
import {
  ADMIN_COOKIE,
  ADMIN_COOKIE_OPTIONS,
  isConfiguredAdminEmail,
  verifyAdminToken,
} from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const oauthError = searchParams.get("error");
  const destination = resolvePostAuthDestination(searchParams.get("next"));

  if (oauthError || !code) {
    if (oauthError) {
      console.error("autentikasi oauth gagal dari provider", { oauthError });
    }
    return NextResponse.redirect(new URL("/login?auth_error=oauth", origin));
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (error || !data.user) {
      console.error("gagal menukar kode oauth menjadi sesi", error);
      return NextResponse.redirect(new URL("/login?auth_error=oauth", origin));
    }

    const { error: profileError } = await supabase
      .from("profil_pengguna")
      .update({ diperbarui_pada: new Date().toISOString() })
      .eq("user_id", data.user.id);
    if (profileError) {
      console.error("gagal menyinkronkan profil pengguna oauth", profileError);
    }

    if (data.session?.access_token && isConfiguredAdminEmail(data.user.email)) {
      const verifiedAdmin = await verifyAdminToken(data.session.access_token);
      if (verifiedAdmin) {
        const response = NextResponse.redirect(new URL("/admin", origin));
        response.cookies.set(ADMIN_COOKIE, data.session.access_token, {
          ...ADMIN_COOKIE_OPTIONS,
          maxAge: data.session.expires_in,
        });
        return response;
      }
    }

    return NextResponse.redirect(new URL(destination, origin));
  } catch (err) {
    console.error("gagal memproses callback autentikasi oauth", err);
    return NextResponse.redirect(new URL("/login?auth_error=oauth", origin));
  }
}
