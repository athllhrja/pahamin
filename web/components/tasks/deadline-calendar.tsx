"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  MONTH_NAMES, QUICK_DEADLINE_PRESETS, SHORT_MONTH_NAMES, WEEKDAY_LABELS,
  addDaysIso, buildMonthCells, buildYearGrid,
} from "@/components/tasks/calendar-grid";
import { parseLocalIsoDate } from "@/lib/tasks/classify-task";
import { cn } from "@/lib/utils";

type CalendarViewMode = "days" | "months" | "years";

interface DeadlineCalendarProps {
  value: string | null | undefined;
  anchorDate?: string | null;
  showPresets?: boolean;
  onSelect: (nextDate: string) => void;
  onClear: () => void;
}

export function DeadlineCalendar({
  value, anchorDate, showPresets = true, onSelect, onClear,
}: DeadlineCalendarProps) {
  const anchor = parseLocalIsoDate(value || anchorDate) ?? new Date();
  const [viewYear, setViewYear] = useState(anchor.getFullYear());
  const [viewMonth, setViewMonth] = useState(anchor.getMonth());
  const [viewMode, setViewMode] = useState<CalendarViewMode>("days");

  const cells = useMemo(() => buildMonthCells(viewYear, viewMonth), [viewYear, viewMonth]);
  const years = useMemo(() => buildYearGrid(viewYear), [viewYear]);

  const handleStep = (delta: number) => {
    if (viewMode === "years") { setViewYear((prev) => prev + delta * 12); return; }
    if (viewMode === "months") { setViewYear((prev) => prev + delta); return; }
    const nextDate = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(nextDate.getFullYear());
    setViewMonth(nextDate.getMonth());
  };

  return (
    <div className="flex w-64 flex-col gap-1.5 select-none">
      {showPresets && (
        <div className="grid grid-cols-3 gap-1">
          {QUICK_DEADLINE_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => onSelect(addDaysIso(preset.offsetDays))}
              className="cursor-pointer rounded-lg border border-[#e5e7eb] bg-[#f8fafc] px-2 py-1 text-[11px] font-medium text-[#374151] transition hover:border-[#bfdbfe] hover:bg-[#eff6ff] hover:text-[#2563eb] dark:border-border dark:bg-accent/40 dark:text-foreground"
            >
              {preset.label}
            </button>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between gap-1">
        <button
          type="button"
          onClick={() => handleStep(-1)}
          aria-label="Sebelumnya"
          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[#4b5563] transition hover:bg-[#f3f4f6] dark:text-foreground dark:hover:bg-accent"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setViewMode((prev) => (prev === "months" ? "days" : "months"))}
            className="cursor-pointer rounded-md px-2 py-1 text-xs font-semibold text-[#111827] transition hover:bg-[#f3f4f6] dark:text-foreground dark:hover:bg-accent"
          >
            {MONTH_NAMES[viewMonth]}
          </button>
          <button
            type="button"
            onClick={() => setViewMode((prev) => (prev === "years" ? "days" : "years"))}
            aria-label="Pilih tahun"
            className="cursor-pointer rounded-md px-2 py-1 text-xs font-semibold text-[#2563eb] transition hover:bg-[#eff6ff] dark:hover:bg-accent"
          >
            {viewYear}
          </button>
        </div>

        <button
          type="button"
          onClick={() => handleStep(1)}
          aria-label="Berikutnya"
          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[#4b5563] transition hover:bg-[#f3f4f6] dark:text-foreground dark:hover:bg-accent"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {viewMode === "years" && (
        <div className="grid grid-cols-3 gap-1.5">
          {years.map((year) => (
            <button
              key={year}
              type="button"
              onClick={() => {
                setViewYear(year);
                setViewMode("days");
              }}
              className={cn(
                "cursor-pointer rounded-lg py-1.5 text-xs font-medium transition",
                year === viewYear
                  ? "bg-[#2563eb] font-semibold text-white"
                  : "text-[#374151] hover:bg-[#f3f4f6] dark:text-foreground dark:hover:bg-accent"
              )}
            >
              {year}
            </button>
          ))}
        </div>
      )}

      {viewMode === "months" && (
        <div className="grid grid-cols-3 gap-1.5">
          {SHORT_MONTH_NAMES.map((label, monthIndex) => (
            <button
              key={label}
              type="button"
              onClick={() => {
                setViewMonth(monthIndex);
                setViewMode("days");
              }}
              className={cn(
                "cursor-pointer rounded-lg py-1.5 text-xs font-medium transition",
                monthIndex === viewMonth
                  ? "bg-[#2563eb] font-semibold text-white"
                  : "text-[#374151] hover:bg-[#f3f4f6] dark:text-foreground dark:hover:bg-accent"
              )}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {viewMode === "days" && (
        <div className="flex flex-col gap-1">
          <div className="grid grid-cols-7 text-center text-[10px] font-semibold text-[#6b7280] dark:text-muted-foreground">
            {WEEKDAY_LABELS.map((dayName) => (
              <span key={dayName} className="py-1">
                {dayName}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-0.5">
            {cells.map((cell) => {
              const isSelected = value === cell.iso;
              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() => onSelect(cell.iso)}
                  aria-label={cell.iso}
                  aria-pressed={isSelected}
                  className={cn(
                    "flex h-7 w-full cursor-pointer items-center justify-center rounded-lg text-xs transition",
                    isSelected
                      ? "bg-[#2563eb] font-semibold text-white"
                      : cell.inCurrentMonth
                        ? "text-[#111827] hover:bg-[#eff6ff] hover:text-[#2563eb] dark:text-foreground dark:hover:bg-accent"
                        : "text-[#9ca3af] hover:bg-[#f3f4f6] dark:text-muted-foreground",
                    cell.isToday && !isSelected && "ring-1 ring-[#2563eb]/60 font-semibold text-[#2563eb]"
                  )}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {value && (
        <button
          type="button"
          onClick={onClear}
          className="w-full cursor-pointer rounded-lg border-t border-[#f3f4f6] pt-2 pb-1 text-center text-xs font-medium text-red-600 transition hover:bg-red-50 focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none dark:border-border dark:hover:bg-red-950/30"
        >
          Hapus tanggal
        </button>
      )}
    </div>
  );
}
