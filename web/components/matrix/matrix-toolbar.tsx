"use client";

import { Search, Sparkles, X } from "lucide-react";
import { SmoothSelect } from "@/components/ui/smooth-select";
import { useLanguage } from "@/components/providers/app-preferences-provider";
import { getTranslation } from "@/lib/i18n/translations";
import type { CourseItem } from "@/lib/schemas/academic";
import type { MatrixStatusFilter } from "@/lib/stores/matrix-store";
import { cn } from "@/lib/utils";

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
  onOpenRecommend?: () => void;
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
  onOpenRecommend,
}: MatrixToolbarProps) {
  const { language } = useLanguage();
  const dict = getTranslation(language);
  const filterOptions: Array<{ key: MatrixStatusFilter; label: string }> = [
    { key: "all", label: dict.common.all },
    { key: "active", label: dict.common.active },
    { key: "completed", label: dict.common.completed },
    { key: "archived", label: dict.common.archived },
  ];
  return (
    <div className="relative z-20 flex shrink-0 flex-wrap items-center justify-between gap-2.5 px-4 pt-3 pb-1 sm:gap-3 sm:px-6 sm:pt-4">
      <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
        <div className="relative flex w-full items-center rounded-xl border border-[#e5e7eb] bg-white px-3 py-2 shadow-2xs transition-[border-color,box-shadow] duration-200 focus-within:border-[#2563eb] focus-within:shadow-xs sm:w-56 lg:w-64 dark:border-border dark:bg-card dark:focus-within:border-ring">
          <Search className="mr-2 h-4 w-4 shrink-0 text-[#9ca3af] dark:text-muted-foreground" />
          <label htmlFor="matrix-search-input" className="sr-only">
            Cari tugas
          </label>
          <input
            id="matrix-search-input"
            type="text"
            value={searchQuery}
            onChange={(event) => onChangeSearch(event.target.value)}
            placeholder={dict.matrix.searchPlaceholder}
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
          <SmoothSelect
            ariaLabel="Filter mata kuliah"
            value={courseFilter}
            onValueChange={onChangeCourseFilter}
            className="w-full bg-white px-3 py-2 text-xs font-normal sm:w-auto sm:min-w-[170px]"
            options={[
              { value: "all", label: dict.matrix.allCourses },
              { value: "none", label: dict.matrix.noCourse },
              ...courses.map((c) => ({ value: c.id, label: c.kode ? `${c.kode} · ${c.nama}` : c.nama })),
            ]}
          />
        )}
      </div>

      <div className="flex w-full flex-wrap items-center justify-between gap-2 sm:w-auto sm:justify-end sm:gap-3">
        <div
          role="group"
          aria-label="Filter status tugas"
          className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-full bg-[#eef4ff] p-1 dark:bg-muted"
        >
          {filterOptions.map((option) => (
            <button
              key={option.key}
              type="button"
              aria-pressed={statusFilter === option.key}
              onClick={() => onChangeFilter(option.key)}
              className={cn(
                "min-h-9 cursor-pointer rounded-full px-2.5 py-1.5 text-xs font-medium transition-[color,background-color,box-shadow,transform] duration-200 ease-out focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none active:scale-95 sm:min-h-0 sm:px-3 sm:py-1",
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
          {completedCount}/{totalCount} {dict.matrix.doneSuffix}
        </span>
        {onOpenRecommend && (
          <button
            type="button"
            onClick={onOpenRecommend}
            className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-xl border border-[#dbeafe] bg-[#eff6ff] px-2.5 py-1.5 text-xs font-semibold text-[#2563eb] transition hover:bg-[#dbeafe] sm:min-h-0 dark:border-border dark:bg-accent"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{dict.matrix.aiRecommend}</span>
          </button>
        )}
      </div>
    </div>
  );
}
