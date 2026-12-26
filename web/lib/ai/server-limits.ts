import "server-only";

import type { AiModeInfo } from "@/lib/ai/client";

export type ServerAiModeInfo = AiModeInfo;

const DEFAULT_AI_MODE: AiModeInfo = {
  provider: "ollama",
  model: "qwen2.5:3b",
};

export async function fetchServerAiMode(
  accessToken?: string
): Promise<ServerAiModeInfo> {
  if (!accessToken) {
    return DEFAULT_AI_MODE;
  }
  const baseUrl = (process.env.FASTAPI_URL ?? "http://127.0.0.1:8000").replace(
    /\/+$/,
    ""
  );
  try {
    const response = await fetch(`${baseUrl}/llm/limits`, {
      cache: "no-store",
      headers: { Authorization: `Bearer ${accessToken}` },
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) {
      return DEFAULT_AI_MODE;
    }
    const payload: unknown = await response.json();
    if (typeof payload !== "object" || payload === null) {
      return DEFAULT_AI_MODE;
    }
    const record = payload as { provider?: unknown; model?: unknown };
    return {
      provider: record.provider === "gemini" ? "gemini" : "ollama",
      model: typeof record.model === "string" && record.model ? record.model : DEFAULT_AI_MODE.model,
    };
  } catch {
    return DEFAULT_AI_MODE;
  }
}
