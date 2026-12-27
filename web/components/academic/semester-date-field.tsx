"use client";

import { useRef, useState } from "react";
import { Calendar } from "lucide-react";
import { formatIndonesianDate } from "@/components/tasks/calendar-grid";
import { DeadlineCalendar } from "@/components/tasks/deadline-calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

interface SemesterDateFieldProps {
  id: string;
  label: string;
  value: string;
  placeholder: string;
  anchorDate?: string | null;
  error?: string;
  onChange: (nextDate: string) => void;
}

export function SemesterDateField({
  id,
  label,
  value,
  placeholder,
  anchorDate,
  error,
  onChange,
}: SemesterDateFieldProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const formatted = formatIndonesianDate(value);

  const closeAndRestoreFocus = () => {
    setOpen(false);
    if (typeof requestAnimationFrame === "function") {
      requestAnimationFrame(() => triggerRef.current?.focus());
    }
  };

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-[11px] font-medium text-[#374151] dark:text-foreground">
        {label}
      </label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          ref={triggerRef}
          id={id}
          aria-invalid={Boolean(error)}
          className={cn(
            "flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-[#d1d5db] bg-[#f8fafc] px-3 py-2 text-left text-xs outline-none transition hover:border-[#93c5fd] focus-visible:border-[#2563eb] focus-visible:bg-white dark:border-border dark:bg-background",
            error && "border-red-400"
          )}
        >
          <span className={cn("truncate", formatted ? "font-medium text-[#111827] dark:text-foreground" : "text-[#9ca3af] dark:text-muted-foreground")}>
            {formatted || placeholder}
          </span>
          <Calendar className="h-3.5 w-3.5 shrink-0 text-[#6b7280] dark:text-muted-foreground" aria-hidden="true" />
        </PopoverTrigger>
        <PopoverContent side="bottom" sideOffset={6} align="start" collisionPadding={12} className="w-auto p-2.5">
          <DeadlineCalendar
            key={value || anchorDate || "empty"}
            value={value || null}
            anchorDate={anchorDate}
            showPresets={false}
            onSelect={(nextDate) => {
              onChange(nextDate);
              closeAndRestoreFocus();
            }}
            onClear={() => {
              onChange("");
              closeAndRestoreFocus();
            }}
          />
        </PopoverContent>
      </Popover>
      {error && <p className="mt-1 text-[11px] text-red-600">{error}</p>}
    </div>
  );
}
