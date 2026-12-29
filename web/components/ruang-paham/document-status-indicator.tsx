"use client";

import { AlertTriangle, CheckCircle2, Loader2 } from "lucide-react";
import { mapDocumentErrorCode, type DocumentStatus } from "@/lib/ai/client";
import { cn } from "@/lib/utils";

interface DocumentStatusIndicatorProps {
  title: string;
  status: DocumentStatus;
  archived: boolean;
  needsReindex: boolean;
  pageCount?: number | null;
  errorCode?: string | null;
  cardOpen: boolean;
}

function getStatusSubtitle(
  status: DocumentStatus,
  archived: boolean,
  needsReindex: boolean,
  pageCount?: number | null,
  errorCode?: string | null
): string {
  if (needsReindex) {
    return mapDocumentErrorCode("EMBED_PROVIDER_MISMATCH");
  }
  if (status === "READY") {
    if (archived) {
      return "Diarsipkan (kuota aktif bebas · ringkasan tersimpan tetap dapat dibaca)";
    }
    return `Siap untuk tanya jawab${pageCount ? ` (${pageCount} halaman terindeks)` : ""}`;
  }
  if (status === "PROCESSING") {
    return "Sedang mengekstrak teks dan membuat embedding RAG…";
  }
  if (status === "PENDING") {
    return "Menunggu pemrosesan dokumen.";
  }
  return mapDocumentErrorCode(errorCode);
}

export function DocumentStatusIndicator({
  title,
  status,
  archived,
  needsReindex,
  pageCount,
  errorCode,
  cardOpen,
}: DocumentStatusIndicatorProps) {
  const subtitle = getStatusSubtitle(
    status,
    archived,
    needsReindex,
    pageCount,
    errorCode
  );

  return (
    <div className="flex min-w-0 flex-1 items-center gap-2.5">
      {status === "READY" && !needsReindex && (
        <CheckCircle2
          aria-hidden="true"
          className="h-4 w-4 shrink-0 text-emerald-600"
        />
      )}
      {status === "PROCESSING" && (
        <Loader2
          aria-hidden="true"
          className="h-4 w-4 shrink-0 animate-spin text-[#2563eb]"
        />
      )}
      {(status === "PENDING" || status === "FAILED" || needsReindex) && (
        <AlertTriangle
          aria-hidden="true"
          className={cn(
            "h-4 w-4 shrink-0",
            status === "FAILED" ? "text-red-600" : "text-amber-600"
          )}
        />
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-semibold text-[#111827] dark:text-foreground">
          {title}
        </p>
        <p
          className={cn(
            "text-[11px] text-[#6b7280] dark:text-muted-foreground",
            !cardOpen && "hidden md:block"
          )}
        >
          {subtitle}
        </p>
      </div>
    </div>
  );
}
