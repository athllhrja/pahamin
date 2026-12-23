import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  CONFIRM_TIMEOUT_MS,
  confirmTasksRequestSchema,
} from "@/lib/tasks/confirm-tasks";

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

  const parsed = confirmTasksRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { detail: "Input tidak valid.", issues: parsed.error.issues },
      { status: 422 }
    );
  }

  const fastApiUrl = process.env.FASTAPI_URL?.replace(/\/+$/, "");
  if (!fastApiUrl) {
    return NextResponse.json(
      { detail: "Layanan backend belum dikonfigurasi." },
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

    const upstream = await fetch(`${fastApiUrl}/tasks/confirm`, {
      method: "POST",
      headers,
      body: JSON.stringify(parsed.data),
      signal: AbortSignal.timeout(CONFIRM_TIMEOUT_MS),
    });

    if (upstream.status === 404 || upstream.status === 501) {
      return NextResponse.json(
        { detail: "Endpoint /tasks/confirm belum tersedia." },
        { status: 404 }
      );
    }

    const data: unknown = await upstream.json().catch(() => null);
    if (!upstream.ok) {
      return NextResponse.json(
        { detail: "Gagal mengonfirmasi tugas di backend." },
        { status: upstream.status }
      );
    }

    return NextResponse.json(data, { status: 200 });
  } catch (error: unknown) {
    console.error("Gagal menghubungi backend /tasks/confirm:", error);
    return NextResponse.json(
      { detail: "Backend tidak dapat dijangkau." },
      { status: 503 }
    );
  }
}
