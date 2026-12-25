"use client";

import { Search, X } from "lucide-react";
import type { MatrixStatusFilter } from "@/lib/stores/matrix-store";
import { cn } from "@/lib/utils";

const FILTER_OPTIONS: Array<{ key: MatrixStatusFilter; label: string }> = [
  { key: "all", label: "Semua" },
  { key: "active", label: "Aktif" },
  { key: "completed", label: "Selesai" },
];

interface MatrixToolbarProps {
  searchQuery: string;
  statusFilter: MatrixStatusFilter;
  completedCount: number;
  totalCount: number;
  onChangeSearch: (query: string) => void;
  onChangeFilter: (filter: MatrixStatusFilter) => void;
}

export function MatrixToolbar({
  searchQuery,
  statusFilter,
  completedCount,
  totalCount,
  onChangeSearch,
  onChangeFilter,
}: MatrixToolbarProps) {
  return (
    <div className="relative z-20 flex shrink-0 flex-wrap items-center justify-between gap-3 px-4 pt-4 pb-1 sm:px-6">
      <div className="relative flex w-full max-w-xs items-center rounded-xl border border-[#e5e7eb] bg-white px-3 py-2 shadow-2xs transition-all duration-200 focus-within:border-[#2563eb] focus-within:shadow-xs">
        <Search className="mr-2 h-4 w-4 shrink-0 text-[#9ca3af]" />
        <label htmlFor="matrix-search-input" className="sr-only">
          Cari tugas
        </label>
        <input
          id="matrix-search-input"
          type="text"
          value={searchQuery}
          onChange={(event) => onChangeSearch(event.target.value)}
          placeholder="Cari tugas..."
          className="min-w-0 flex-1 bg-transparent text-xs text-[#111827] placeholder-[#9ca3af] outline-none sm:text-sm"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onChangeSearch("")}
            aria-label="Hapus pencarian"
            className="cursor-pointer rounded p-0.5 text-[#9ca3af] hover:text-[#111827]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className="flex items-center gap-3">
        <div className="inline-flex items-center gap-1 rounded-full bg-[#eef4ff] p-1">
          {FILTER_OPTIONS.map((option) => (
            <button
              key={option.key}
              type="button"
              onClick={() => onChangeFilter(option.key)}
              className={cn(
                "cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-all duration-200 ease-out active:scale-95",
                statusFilter === option.key
                  ? "bg-white font-semibold text-[#2563eb] shadow-2xs"
                  : "text-[#4b5563] hover:text-[#111827]"
              )}
            >
              {option.label}
            </button>
          ))}
        </div>

        <span className="hidden text-xs font-medium text-[#6b7280] sm:inline">
          {completedCount}/{totalCount} selesai
        </span>
      </div>
    </div>
  );
}
