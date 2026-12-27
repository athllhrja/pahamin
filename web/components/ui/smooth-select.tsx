"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export interface SmoothSelectOption {
  value: string;
  label: string;
}

const EMPTY_SENTINEL = "__empty__";

interface SmoothSelectProps {
  id?: string;
  ariaLabel: string;
  value: string;
  options: SmoothSelectOption[];
  disabled?: boolean;
  className?: string;
  contentClassName?: string;
  onValueChange: (value: string) => void;
}

export function SmoothSelect({
  id,
  ariaLabel,
  value,
  options,
  disabled = false,
  className,
  contentClassName,
  onValueChange,
}: SmoothSelectProps) {
  const encodedValue = value === "" ? EMPTY_SENTINEL : value;
  const selectedLabel =
    options.find((opt) => opt.value === value)?.label ?? options[0]?.label ?? "";

  return (
    <Select
      value={encodedValue}
      disabled={disabled}
      onValueChange={(nextVal) => {
        if (typeof nextVal !== "string") return;
        onValueChange(nextVal === EMPTY_SENTINEL ? "" : nextVal);
      }}
    >
      <SelectTrigger
        id={id}
        aria-label={ariaLabel}
        className={cn(
          "h-auto w-full cursor-pointer justify-between gap-2 rounded-xl border border-[#d1d5db] bg-[#f8fafc] px-3 py-2 text-xs font-medium text-[#111827] shadow-2xs transition-[border-color,background-color,box-shadow] duration-150 hover:border-[#93c5fd] hover:bg-white focus-visible:border-[#2563eb] focus-visible:ring-2 focus-visible:ring-[#2563eb]/20 dark:border-border dark:bg-background dark:text-foreground dark:hover:bg-accent/30",
          className
        )}
      >
        <span className="min-w-0 truncate">{selectedLabel}</span>
      </SelectTrigger>
      <SelectContent
        align="start"
        alignItemWithTrigger={false}
        sideOffset={4}
        className={cn("max-h-60 min-w-[160px] rounded-xl p-1", contentClassName)}
      >
        {options.map((opt) => {
          const encodedOpt = opt.value === "" ? EMPTY_SENTINEL : opt.value;
          return (
            <SelectItem
              key={encodedOpt}
              value={encodedOpt}
              className="cursor-pointer rounded-lg px-2.5 py-1.5 text-xs transition-colors"
            >
              {opt.label}
            </SelectItem>
          );
        })}
      </SelectContent>
    </Select>
  );
}
