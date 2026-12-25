"use client";

import { useRef, useState } from "react";
import { Calendar } from "lucide-react";
import { DeadlineCalendar } from "@/components/tasks/deadline-calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  formatDeadlineBadge,
  type DeadlineBadgeInfo,
} from "@/lib/utils/classify-task";
import { cn } from "@/lib/utils";

const TONE_CLASSES: Record<DeadlineBadgeInfo["tone"], string> = {
  overdue:
    "border-red-200 bg-red-50 text-red-700 dark:border-red-800/60 dark:bg-red-950/60 dark:text-red-300",
  today:
    "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/60 dark:text-amber-300",
  tomorrow:
    "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800/60 dark:bg-blue-950/60 dark:text-blue-300",
  upcoming:
    "border-[#bfdbfe] bg-[#eff6ff] text-[#1e40af] dark:border-border dark:bg-accent dark:text-foreground",
};

interface DeadlinePickerProps {
  value: string | null | undefined;
  onChange: (nextDate: string | null) => void;
  ariaLabel?: string;
  disabled?: boolean;
}

export function DeadlinePicker({
  value,
  onChange,
  ariaLabel = "Pilih tenggat tugas",
  disabled = false,
}: DeadlinePickerProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const badge = formatDeadlineBadge(value);

  const closeAndRestoreFocus = () => {
    setOpen(false);
    if (typeof requestAnimationFrame === "function") {
      requestAnimationFrame(() => triggerRef.current?.focus());
    }
  };

  return (
    <Popover
      open={disabled ? false : open}
      onOpenChange={(nextOpen) => {
        if (!disabled) setOpen(nextOpen);
      }}
    >
      <PopoverTrigger
        ref={triggerRef}
        disabled={disabled}
        aria-label={ariaLabel}
        className={cn(
          "inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50",
          badge
            ? TONE_CLASSES[badge.tone]
            : "border-[#e5e7eb] bg-[#f8fafc] text-[#6b7280] hover:border-[#cbd5e1] hover:text-[#111827] dark:border-border dark:bg-muted/50 dark:text-muted-foreground dark:hover:text-foreground"
        )}
      >
        <Calendar className="h-3 w-3 shrink-0" />
        <span>{badge ? badge.label : "Tenggat"}</span>
      </PopoverTrigger>

      <PopoverContent
        side="bottom"
        sideOffset={6}
        align="start"
        collisionPadding={12}
        className="w-auto p-2.5"
      >
        <DeadlineCalendar
          value={value}
          onSelect={(nextDate) => {
            onChange(nextDate);
            closeAndRestoreFocus();
          }}
          onClear={() => {
            onChange(null);
            closeAndRestoreFocus();
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
