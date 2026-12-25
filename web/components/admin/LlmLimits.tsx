import { Cpu } from "lucide-react";
import { Card } from "@/components/ui/card";
import { llmLimitsSchema, type LlmLimitsData } from "@/lib/schemas/admin";

const DEMO_LIMITS: LlmLimitsData = {
  provider: "ollama",
  model: "qwen2.5:3b",
  context_tokens: 4096,
  question_chars: 1000,
  chat_per_minute: 20,
  pdf_per_minute: 5,
};

async function fetchLimits(token?: string): Promise<LlmLimitsData | null> {
  if (!token) {
    return DEMO_LIMITS;
  }
  const baseUrl = process.env.FASTAPI_URL || "http://127.0.0.1:8000";
  try {
    const response = await fetch(new URL("/llm/limits", baseUrl), {
      cache: "no-store",
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return llmLimitsSchema.parse(await response.json());
  } catch (error) {
    console.error("Gagal memuat batas LLM", error);
    return null;
  }
}

export async function LlmLimits({ token }: { token?: string }) {
  const limits = await fetchLimits(token);
  return (
    <Card className="ui-enter ui-enter-delay-2 p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <h2 className="flex items-center gap-2 text-base font-semibold">
        <Cpu className="size-5 text-[#2563eb]" />
        Batas penggunaan LLM
      </h2>
      {limits ? (
        <dl className="grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground">Model aktif</dt>
            <dd className="font-medium">
              {limits.provider === "gemini" ? "Gemini Cloud" : "Ollama Lokal"} ·{" "}
              {limits.model}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Kapasitas konteks</dt>
            <dd className="font-medium">
              {limits.context_tokens.toLocaleString("id-ID")} token
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Panjang pertanyaan</dt>
            <dd className="font-medium">
              {limits.question_chars.toLocaleString("id-ID")} karakter
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Per pengguna per menit</dt>
            <dd className="font-medium">
              {limits.chat_per_minute} chat · {limits.pdf_per_minute} proses PDF
            </dd>
          </div>
        </dl>
      ) : (
        <p role="alert">
          Batas LLM belum tersedia. Periksa koneksi ke API PahaMIn.
        </p>
      )}
    </Card>
  );
}
