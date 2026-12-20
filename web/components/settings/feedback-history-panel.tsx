"use client";

import { cn } from "cn";
import type { FeedbackEntry } from "@/types/domain";

interface FeedbackHistoryPanelProps {
  history: FeedbackEntry[];
}

export function FeedbackHistoryPanel({ history }: FeedbackHistoryPanelProps) {
  return (
    <div className="rounded-2xl border border-[#e5e7eb] bg-white p-5 shadow-xs lg:col-span-2 dark:border-border dark:bg-card">
      <h3 className="mb-3 text-sm font-bold text-[#111827] dark:text-foreground">
        Riwayat Kiriman Anda
      </h3>
      {history.length === 0 ? (
        <p className="text-xs text-[#6b7280] italic">
          Belum ada laporan atau feedback yang dikirim.
        </p>
      ) : (
        <div className="flex max-h-80 flex-col gap-2.5 overflow-y-auto">
          {history.map((entry) => (
            <div
              key={entry.umpan_balik_id}
              className="rounded-xl border border-[#e5e7eb] p-3 dark:border-border"
            >
              <div className="mb-1 flex items-center justify-between">
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase",
                    entry.jenis === "bug"
                      ? "bg-red-100 text-red-700"
                      : "bg-blue-100 text-blue-700"
                  )}
                >
                  {entry.jenis}
                </span>
                <span className="text-[10px] text-[#6b7280]">
                  {entry.dibuat_pada.slice(0, 10)}
                </span>
              </div>
              <p className="text-xs break-words text-[#374151] dark:text-foreground">
                {entry.isi}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
