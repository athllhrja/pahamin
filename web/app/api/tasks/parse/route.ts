import { NextResponse } from "next/server";
import { z } from "zod";
import { MAX_NATURAL_INPUT_LENGTH } from "@/lib/tasks/parse-tasks";
import { createClient } from "@/lib/supabase/server";

const parseRequestSchema = z.object({
  text: z.string().trim().min(1).max(MAX_NATURAL_INPUT_LENGTH),
  today: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  timezone: z.string().min(1),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { detail: "Body permintaan tidak valid." },
      { status: 400 }
    );
  }

  const parsed = parseRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { detail: "Input tidak valid.", issues: parsed.error.issues },
      { status: 422 }
    );
  }

  const fastApiUrl = process.env.FASTAPI_URL?.replace(/\/+$/, "");
  if (!fastApiUrl) {
    return NextResponse.json(
      { detail: "Layanan AI belum dikonfigurasi." },
      { status: 503 }
    );
  }

  let accessToken: string | null = null;
  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    const supabase = await createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();
    accessToken = session?.access_token ?? null;
  }

  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Accept: "application/json",
    };
    if (accessToken) {
      headers.Authorization = `Bearer ${accessToken}`;
    }

    const upstream = await fetch(`${fastApiUrl}/tasks/parse`, {
      method: "POST",
      headers,
      body: JSON.stringify(parsed.data),
      signal: AbortSignal.timeout(20_000),
    });

    if (upstream.status === 404 || upstream.status === 501) {
      return NextResponse.json(
        { detail: "Endpoint /tasks/parse belum tersedia." },
        { status: 404 }
      );
    }

    const data: unknown = await upstream.json().catch(() => null);
    if (!upstream.ok) {
      return NextResponse.json(
        { detail: "Gagal memproses tugas di backend AI." },
        { status: upstream.status }
      );
    }

    return NextResponse.json(data, { status: 200 });
  } catch (error: unknown) {
    console.error("Gagal menghubungi backend /tasks/parse:", error);
    return NextResponse.json(
      { detail: "Backend AI tidak dapat dijangkau." },
      { status: 503 }
    );
  }
}
