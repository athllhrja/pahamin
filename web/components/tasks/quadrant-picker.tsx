"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { QUADRANT_CONFIG } from "@/components/matrix/quadrant-config";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { QuadrantKey } from "@/lib/schemas/matrix";
import { cn } from "@/lib/utils";

const QUADRANT_SHORT_DESC: Record<QuadrantKey, string> = {
  DO: "Mendesak & penting",
  DECIDE: "Penting, jadwalkan",
  DELEGATE: "Mendesak, delegasikan",
  DELETE: "Prioritas rendah",
};

interface QuadrantPickerProps {
  value: QuadrantKey;
  onChange: (quadrant: QuadrantKey) => void;
  ariaLabel?: string;
  disabled?: boolean;
}

export function QuadrantPicker({
  value,
  onChange,
  ariaLabel = "Pilih kuadran",
  disabled = false,
}: QuadrantPickerProps) {
  const [open, setOpen] = useState(false);

  const current =
    QUADRANT_CONFIG.find((item) => item.key === value) ?? QUADRANT_CONFIG[0];
  const CurrentIcon = current.icon;

  return (
    <Popover
      open={disabled ? false : open}
      onOpenChange={(nextOpen) => {
        if (!disabled) setOpen(nextOpen);
      }}
    >
      <PopoverTrigger
        disabled={disabled}
        aria-label={ariaLabel}
        className={cn(
          "inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50",
          current.badgeClass
        )}
      >
        <CurrentIcon className="h-3 w-3 shrink-0" />
        <span>{current.label}</span>
        <ChevronDown className="h-3 w-3 shrink-0 opacity-75" />
      </PopoverTrigger>

      <PopoverContent className="w-52 p-1.5" align="end">
        <div role="listbox" aria-label={ariaLabel} className="flex flex-col">
          {QUADRANT_CONFIG.map((item) => {
            const IconComponent = item.icon;
            const isSelected = item.key === value;

            return (
              <button
                key={item.key}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(item.key);
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none",
                  isSelected
                    ? "bg-[#eff6ff] dark:bg-accent"
                    : "hover:bg-[#f3f4f6] dark:hover:bg-muted"
                )}
              >
                <span
                  className={cn(
                    "flex h-6 w-6 shrink-0 items-center justify-center rounded-lg",
                    item.iconClass
                  )}
                >
                  <IconComponent className="h-3.5 w-3.5" />
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="text-xs font-semibold text-[#111827] dark:text-foreground">
                    {item.label}
                  </span>
                  <span className="text-[11px] text-[#6b7280] dark:text-muted-foreground">
                    {QUADRANT_SHORT_DESC[item.key]}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
