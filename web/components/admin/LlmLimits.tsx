import { Cpu } from "lucide-react";
import { z } from "zod";
import { Card } from "@/components/ui/card";

const limitsSchema = z.object({
  model: z.string(),
  context_tokens: z.number().int().positive(),
  question_chars: z.number().int().positive(),
  chat_per_minute: z.number().int().positive(),
  pdf_per_minute: z.number().int().positive(),
});

async function fetchLimits() {
  const baseUrl = process.env.FASTAPI_URL || "http://127.0.0.1:8000";
  try {
    const response = await fetch(new URL("/llm/limits", baseUrl), {
      cache: "no-store",
      signal: AbortSignal.timeout(3000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return limitsSchema.parse(await response.json());
  } catch (error) {
    console.error("Gagal memuat batas LLM", error);
    return null;
  }
}

export async function LlmLimits() {
  const limits = await fetchLimits();
  return (
    <Card className="p-5 shadow-sm">
      <h2 className="flex items-center gap-2 text-base font-semibold">
        <Cpu className="size-5 text-[#2563eb]" />Batas penggunaan LLM
      </h2>
      {limits ? (
        <dl className="grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground">Model chat</dt>
            <dd className="font-medium">{limits.model}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Kapasitas konteks</dt>
            <dd className="font-medium">{limits.context_tokens.toLocaleString("id-ID")} token</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Panjang pertanyaan</dt>
            <dd className="font-medium">{limits.question_chars.toLocaleString("id-ID")} karakter</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Per pengguna per menit</dt>
            <dd className="font-medium">{limits.chat_per_minute} chat · {limits.pdf_per_minute} proses PDF</dd>
          </div>
        </dl>
      ) : <p role="alert">Batas LLM belum tersedia. Periksa koneksi ke API PahaMIn.</p>}
    </Card>
  );
}
