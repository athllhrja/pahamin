"use client";

import { Search, X } from "lucide-react";
import type { CourseItem } from "@/lib/schemas/academic";
import type { MatrixStatusFilter } from "@/lib/stores/matrix-store";
import { cn } from "@/lib/utils";

const FILTER_OPTIONS: Array<{ key: MatrixStatusFilter; label: string }> = [
  { key: "all", label: "Semua" },
  { key: "active", label: "Aktif" },
  { key: "completed", label: "Selesai" },
  { key: "archived", label: "Arsip" },
];

interface MatrixToolbarProps {
  searchQuery: string;
  statusFilter: MatrixStatusFilter;
  completedCount: number;
  totalCount: number;
  courseFilter?: string;
  courses?: CourseItem[];
  onChangeSearch: (query: string) => void;
  onChangeFilter: (filter: MatrixStatusFilter) => void;
  onChangeCourseFilter?: (courseId: string) => void;
}

export function MatrixToolbar({
  searchQuery,
  statusFilter,
  completedCount,
  totalCount,
  courseFilter = "all",
  courses = [],
  onChangeSearch,
  onChangeFilter,
  onChangeCourseFilter,
}: MatrixToolbarProps) {
  return (
    <div className="relative z-20 flex shrink-0 flex-wrap items-center justify-between gap-3 px-4 pt-4 pb-1 sm:px-6">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex w-full max-w-xs items-center rounded-xl border border-[#e5e7eb] bg-white px-3 py-2 shadow-2xs transition-[border-color,box-shadow] duration-200 focus-within:border-[#2563eb] focus-within:shadow-xs dark:border-border dark:bg-card dark:focus-within:border-ring">
          <Search className="mr-2 h-4 w-4 shrink-0 text-[#9ca3af] dark:text-muted-foreground" />
          <label htmlFor="matrix-search-input" className="sr-only">
            Cari tugas
          </label>
          <input
            id="matrix-search-input"
            type="text"
            value={searchQuery}
            onChange={(event) => onChangeSearch(event.target.value)}
            placeholder="Cari tugas…"
            className="min-w-0 flex-1 bg-transparent text-xs text-[#111827] placeholder-[#9ca3af] outline-none sm:text-sm dark:text-foreground dark:placeholder:text-muted-foreground"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onChangeSearch("")}
              aria-label="Hapus pencarian"
              className="cursor-pointer rounded p-0.5 text-[#9ca3af] hover:text-[#111827] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none dark:text-muted-foreground dark:hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {onChangeCourseFilter && courses.length > 0 && (
          <select
            aria-label="Filter mata kuliah"
            value={courseFilter}
            onChange={(event) => onChangeCourseFilter(event.target.value)}
            className="rounded-xl border border-[#e5e7eb] bg-white px-3 py-2 text-xs text-[#111827] shadow-2xs dark:border-border dark:bg-card dark:text-foreground"
          >
            <option value="all">Semua Mata Kuliah</option>
            <option value="none">Tanpa Mata Kuliah</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.kode ? `${c.kode} · ${c.nama}` : c.nama}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="flex items-center gap-3">
        <div
          role="group"
          aria-label="Filter status tugas"
          className="inline-flex items-center gap-1 rounded-full bg-[#eef4ff] p-1 dark:bg-muted"
        >
          {FILTER_OPTIONS.map((option) => (
            <button
              key={option.key}
              type="button"
              aria-pressed={statusFilter === option.key}
              onClick={() => onChangeFilter(option.key)}
              className={cn(
                "cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-[color,background-color,box-shadow,transform] duration-200 ease-out focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none active:scale-95",
                statusFilter === option.key
                  ? "bg-white font-semibold text-[#2563eb] shadow-2xs dark:bg-card dark:text-primary"
                  : "text-[#4b5563] hover:text-[#111827] dark:text-muted-foreground dark:hover:text-foreground"
              )}
            >
              {option.label}
            </button>
          ))}
        </div>

        <span className="hidden text-xs font-medium text-[#6b7280] tabular-nums sm:inline dark:text-muted-foreground">
          {completedCount}/{totalCount} selesai
        </span>
      </div>
    </div>
  );
}
