import "server-only";

import { NextResponse, type NextRequest } from "next/server";
import type { z } from "zod";
import {
  resolveExpectedOrigin,
  validateCsrfRequestHeaders,
} from "@/lib/ai/csrf";
import { createClient } from "@/lib/supabase/server";

function hasValidCsrfHeaders(request: NextRequest): boolean {
  const expectedOrigin = resolveExpectedOrigin({
    xForwardedHost: request.headers.get("x-forwarded-host"),
    host: request.headers.get("host"),
    xForwardedProto: request.headers.get("x-forwarded-proto"),
    fallbackOrigin: request.nextUrl.origin,
    fallbackProtocol: request.nextUrl.protocol,
  });
  return validateCsrfRequestHeaders({
    contentType: request.headers.get("content-type"),
    origin: request.headers.get("origin"),
    expectedOrigin,
  });
}

export async function forwardTaskRequest<T>(
  request: NextRequest,
  targetPath: string,
  schema: z.ZodType<T>,
  timeoutMs: number,
  notFoundMessage: string,
  upstreamErrorMessage: string
): Promise<NextResponse> {
  if (!hasValidCsrfHeaders(request)) {
    return NextResponse.json(
      { detail: "Permintaan ditolak oleh validasi CSRF/origin." },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { detail: "Body permintaan tidak valid." },
      { status: 400 }
    );
  }

  const parsed = schema.safeParse(body);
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
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json(
        { detail: "Sesi tidak valid. Silakan masuk kembali." },
        { status: 401 }
      );
    }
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

    const upstream = await fetch(`${fastApiUrl}${targetPath}`, {
      method: "POST",
      headers,
      body: JSON.stringify(parsed.data),
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (upstream.status === 404 || upstream.status === 501) {
      return NextResponse.json({ detail: notFoundMessage }, { status: 404 });
    }

    const data: unknown = await upstream.json().catch(() => null);
    if (!upstream.ok) {
      return NextResponse.json(
        { detail: upstreamErrorMessage },
        { status: upstream.status }
      );
    }

    return NextResponse.json(data, { status: 200 });
  } catch (error: unknown) {
    console.error(`Gagal menghubungi backend ${targetPath}:`, error);
    return NextResponse.json(
      { detail: "Backend AI tidak dapat dijangkau." },
      { status: 503 }
    );
  }
}
