import { Activity, Database, FileWarning, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { AdminMonitoring } from "@/lib/schemas/admin";
import { cn } from "@/lib/utils";

interface ServiceHealthSnapshot {
  apiUp: boolean;
  aiState: "up" | "down" | "unknown";
  latencyMs: number | null;
}

const PDF_ERROR_LABELS: Record<string, string> = {
  INVALID_PDF: "Format PDF tidak valid",
  CORRUPT: "Berkas rusak",
  ENCRYPTED: "PDF terenkripsi",
  EMPTY: "PDF kosong",
  NO_TEXT: "Tanpa teks (hasil pindai)",
  FILE_TOO_LARGE: "Ukuran > 5 MB",
  TIMEOUT: "Melewati batas waktu",
  UPSTREAM_UNAVAILABLE: "Layanan AI/storage tidak tersedia",
  INTERNAL_ERROR: "Kesalahan internal",
};

async function fetchServiceHealth(isDemo: boolean): Promise<ServiceHealthSnapshot> {
  if (isDemo) {
    return { apiUp: true, aiState: "up", latencyMs: 18 };
  }
  const baseUrl = process.env.FASTAPI_URL || "http://127.0.0.1:8000";
  const startedAt = Date.now();
  try {
    const response = await fetch(new URL("/health", baseUrl), {
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    const latencyMs = Date.now() - startedAt;
    if (!response.ok) {
      return { apiUp: false, aiState: "down", latencyMs };
    }
    const payload: unknown = await response.json();
    const ollamaValue =
      typeof payload === "object" && payload !== null && "ollama" in payload
        ? (payload as { ollama?: unknown }).ollama
        : undefined;
    const aiState =
      ollamaValue === "up" || ollamaValue === "down" ? ollamaValue : "unknown";
    return { apiUp: true, aiState, latencyMs };
  } catch (error) {
    console.error("Gagal memeriksa kesehatan layanan AI", error);
    return { apiUp: false, aiState: "down", latencyMs: null };
  }
}

function formatMegabytes(bytes: number): string {
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(mb >= 10 ? 1 : 2)} MB`;
}

export async function AdminMonitoringSection({
  monitoring,
  isDemo = false,
}: {
  monitoring: AdminMonitoring | null;
  isDemo?: boolean;
}) {
  const health = await fetchServiceHealth(isDemo);
  const insufficientRatio =
    monitoring && monitoring.totalChat > 0
      ? Math.round((monitoring.insufficientChat / monitoring.totalChat) * 100)
      : 0;

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card className="ui-enter gap-4 p-5 shadow-sm">
        <h2 className="flex items-center gap-2 text-base font-semibold">
          <Activity className="size-5 text-[#2563eb]" />
          Kesehatan layanan
        </h2>
        <div className="flex flex-col gap-3 text-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-muted-foreground">Backend FastAPI</span>
            <Badge variant={health.apiUp ? "secondary" : "destructive"}>
              {health.apiUp
                ? `Aktif${health.latencyMs !== null ? ` · ${health.latencyMs} ms` : ""}`
                : "Tidak terjangkau"}
            </Badge>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-muted-foreground">Layanan AI (Ollama)</span>
            <Badge variant={health.aiState === "up" ? "secondary" : "destructive"}>
              {health.aiState === "up"
                ? "Aktif"
                : health.aiState === "down"
                  ? "Mati"
                  : "Tidak diketahui"}
            </Badge>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-muted-foreground">Database Supabase</span>
            <Badge variant="secondary">Terhubung</Badge>
          </div>
        </div>
      </Card>

      <Card className="ui-enter ui-enter-delay-1 gap-4 p-5 shadow-sm">
        <h2 className="flex items-center gap-2 text-base font-semibold">
          <Sparkles className="size-5 text-[#2563eb]" />
          Kualitas RAG &amp; penyimpanan
        </h2>
        {monitoring ? (
          <dl className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-muted-foreground">Total jawaban AI</dt>
              <dd className="mt-0.5 text-lg font-bold">
                {monitoring.totalChat.toLocaleString("id-ID")}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Rasio konteks kurang</dt>
              <dd
                className={cn(
                  "mt-0.5 text-lg font-bold",
                  insufficientRatio >= 40
                    ? "text-red-600"
                    : insufficientRatio >= 20
                      ? "text-amber-600"
                      : "text-emerald-600"
                )}
              >
                {insufficientRatio}%{" "}
                <span className="text-xs font-normal text-muted-foreground">
                  ({monitoring.insufficientChat})
                </span>
              </dd>
            </div>
            <div>
              <dt className="flex items-center gap-1 text-muted-foreground">
                <Database className="size-3.5" />
                Total berkas PDF
              </dt>
              <dd className="mt-0.5 font-semibold">
                {formatMegabytes(monitoring.totalUkuranPdf)}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Potongan vektor</dt>
              <dd className="mt-0.5 font-semibold">
                {monitoring.totalPotongan.toLocaleString("id-ID")} chunk
              </dd>
            </div>
          </dl>
        ) : (
          <p className="text-sm text-muted-foreground">
            Data monitoring belum tersedia. Jalankan migrasi SQL terbaru untuk
            mengaktifkannya.
          </p>
        )}
      </Card>

      <Card className="ui-enter ui-enter-delay-2 gap-4 p-5 shadow-sm lg:col-span-2">
        <h2 className="flex items-center gap-2 text-base font-semibold">
          <FileWarning className="size-5 text-[#2563eb]" />
          Rincian kegagalan pemrosesan PDF
        </h2>
        {!monitoring ? (
          <p className="text-sm text-muted-foreground">
            Data kegagalan PDF belum tersedia.
          </p>
        ) : monitoring.pdfErrors.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Tidak ada berkas PDF yang gagal diproses.
          </p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {monitoring.pdfErrors.map((item) => (
              <div
                key={item.kode}
                className="flex items-center justify-between gap-2 rounded-xl border bg-muted/30 px-3.5 py-2.5 text-sm"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold">{item.kode}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {PDF_ERROR_LABELS[item.kode] ?? "Kesalahan pemrosesan"}
                  </p>
                </div>
                <Badge variant="destructive">{item.jumlah}</Badge>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
