import "server-only";

import { NextResponse, type NextRequest } from "next/server";
import type { z } from "zod";
import {
  resolveExpectedOrigin,
  validateCsrfRequestHeaders,
} from "@/lib/ai/csrf";
import { createClient } from "@/lib/supabase/server";

const FASTAPI_TIMEOUT_MS = 65_000;
const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

function buildErrorJson(
  status: number,
  code: string,
  message: string,
  requestId: string
): NextResponse {
  return NextResponse.json(
    { status: "error", code, message, request_id: requestId },
    {
      status,
      headers: {
        ...NO_STORE_HEADERS,
        "X-Request-ID": requestId,
      },
    }
  );
}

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

async function parseValidatedBody<T>(
  request: NextRequest,
  schema: z.ZodType<T>,
  allowEmptyBody: boolean
): Promise<{ data: T } | { invalid: true }> {
  let rawText = "";
  try {
    rawText = await request.text();
  } catch (error) {
    console.error("gagal membaca body request", error);
    return { invalid: true };
  }

  if (!rawText.trim()) {
    if (!allowEmptyBody) {
      return { invalid: true };
    }
    const parsedEmpty = schema.safeParse({});
    return parsedEmpty.success ? { data: parsedEmpty.data } : { invalid: true };
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawText);
  } catch {
    return { invalid: true };
  }

  const result = schema.safeParse(parsedJson);
  if (!result.success) {
    return { invalid: true };
  }
  return { data: result.data };
}

export async function forwardAiRequest<T>(
  request: NextRequest,
  targetPath: string,
  schema: z.ZodType<T>,
  options: { allowEmptyBody?: boolean; pathValidationError?: string } = {}
): Promise<NextResponse> {
  const requestId = crypto.randomUUID();

  if (!hasValidCsrfHeaders(request)) {
    return buildErrorJson(
      403,
      "FORBIDDEN",
      "Permintaan ditolak oleh kebijakan keamanan origin.",
      requestId
    );
  }

  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return buildErrorJson(
      503,
      "UPSTREAM_UNAVAILABLE",
      "Konfigurasi layanan autentikasi belum tersedia.",
      requestId
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!user || !session?.access_token) {
    return buildErrorJson(
      401,
      "AUTH_INVALID",
      "Sesi tidak valid atau telah berakhir.",
      requestId
    );
  }

  if (options.pathValidationError) {
    return buildErrorJson(
      422,
      "VALIDATION_ERROR",
      options.pathValidationError,
      requestId
    );
  }

  const parsed = await parseValidatedBody(
    request,
    schema,
    options.allowEmptyBody ?? false
  );
  if ("invalid" in parsed) {
    return buildErrorJson(
      422,
      "VALIDATION_ERROR",
      "Format permintaan tidak valid.",
      requestId
    );
  }

  const fastApiBaseUrl = (
    process.env.FASTAPI_URL ?? "http://127.0.0.1:8000"
  ).replace(/\/+$/, "");

  try {
    const upstreamResponse = await fetch(`${fastApiBaseUrl}${targetPath}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${session.access_token}`,
        "Content-Type": "application/json",
        "X-Request-ID": requestId,
      },
      body: JSON.stringify(parsed.data),
      cache: "no-store",
      signal: AbortSignal.timeout(FASTAPI_TIMEOUT_MS),
    });

    const responseText = await upstreamResponse.text();
    let payload: unknown;
    try {
      payload = JSON.parse(responseText);
    } catch {
      console.error("respons FastAPI bukan JSON valid", {
        requestId,
        status: upstreamResponse.status,
      });
      return buildErrorJson(
        503,
        "UPSTREAM_UNAVAILABLE",
        "Respons layanan AI tidak valid.",
        requestId
      );
    }

    const upstreamRequestId =
      upstreamResponse.headers.get("X-Request-ID") ?? requestId;
    const headers: Record<string, string> = {
      ...NO_STORE_HEADERS,
      "X-Request-ID": upstreamRequestId,
    };
    const retryAfter = upstreamResponse.headers.get("Retry-After");
    if (retryAfter) {
      headers["Retry-After"] = retryAfter;
    }

    return NextResponse.json(payload, {
      status: upstreamResponse.status,
      headers,
    });
  } catch (error) {
    console.error("gagal meneruskan permintaan ke FastAPI", {
      requestId,
      targetPath,
      error,
    });
    return buildErrorJson(
      503,
      "UPSTREAM_UNAVAILABLE",
      "Layanan AI sedang tidak tersedia.",
      requestId
    );
  }
}

export function createValidationErrorResponse(
  message: string,
  requestId: string
): NextResponse {
  return buildErrorJson(422, "VALIDATION_ERROR", message, requestId);
}
