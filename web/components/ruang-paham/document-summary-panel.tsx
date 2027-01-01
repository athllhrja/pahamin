"use client";

import type { SummaryData } from "@/lib/ai/client";
import { cn } from "@/lib/utils";

interface DocumentSummaryPanelProps {
  summary: SummaryData;
  compactMode: boolean;
  cardOpen: boolean;
}

export function DocumentSummaryPanel({
  summary,
  compactMode,
  cardOpen,
}: DocumentSummaryPanelProps) {
  return (
    <div
      className={cn(
        "ui-pop matrix-scroll rounded-2xl border border-[#dbeafe] bg-white p-3.5 text-xs shadow-xs sm:p-4 dark:border-border dark:bg-card",
        compactMode && "touch-pan-y max-h-28 overflow-y-auto overscroll-contain sm:max-h-40",
        !cardOpen && "hidden md:block"
      )}
    >
      <div className="mb-1.5 flex items-center justify-between">
        <span className="font-semibold text-[#1e40af] dark:text-primary">
          Ringkasan Materi
        </span>
        <span className="rounded-full bg-[#eff6ff] px-2 py-0.5 text-[10px] font-medium text-[#2563eb] dark:bg-accent dark:text-foreground">
          {summary.cached ? "Tersimpan" : "Baru dibuat"}
        </span>
      </div>
      <p className="leading-relaxed text-[#374151] dark:text-foreground">
        {summary.summary}
      </p>
      {summary.key_points.length > 0 && (
        <ul className="mt-2 list-disc space-y-1 pl-4 text-[#4b5563] dark:text-muted-foreground">
          {summary.key_points.map((point, index) => (
            <li key={`${index}-${point.slice(0, 16)}`}>{point}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
