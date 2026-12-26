import { NextResponse } from "next/server";
import { fetchServerAiMode } from "@/lib/ai/server-limits";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return NextResponse.json(await fetchServerAiMode(), {
      headers: { "Cache-Control": "no-store" },
    });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!user || !session?.access_token) {
    return NextResponse.json(
      { status: "error", code: "AUTH_INVALID", message: "Sesi tidak valid." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const mode = await fetchServerAiMode(session.access_token);
  return NextResponse.json(mode, { headers: { "Cache-Control": "no-store" } });
}
