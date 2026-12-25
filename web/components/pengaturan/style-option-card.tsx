"use client";

import type { LucideIcon } from "lucide-react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface StyleOptionCardProps {
  label: string;
  description: string;
  icon: LucideIcon;
  selected: boolean;
  onSelect: () => void;
}

export function StyleOptionCard({
  label,
  description,
  icon: IconComponent,
  selected,
  onSelect,
}: StyleOptionCardProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={cn(
        "flex w-full cursor-pointer items-start gap-4 rounded-2xl border p-4 text-left transition-all duration-200 ease-out hover:-translate-y-0.5 active:scale-[0.99] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none",
        selected
          ? "border-[#2563eb] bg-[#eff6ff] shadow-2xs dark:bg-accent"
          : "border-[#e5e7eb] bg-white hover:border-[#bfdbfe] hover:bg-[#f8fafc] dark:border-border dark:bg-card dark:hover:bg-accent/50"
      )}
    >
      <span
        className={cn(
          "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition",
          selected
            ? "bg-[#2563eb] text-white"
            : "bg-[#f3f4f6] text-[#6b7280] dark:bg-muted dark:text-muted-foreground"
        )}
      >
        <IconComponent className="h-5 w-5" />
      </span>

      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-sm font-semibold text-[#111827] dark:text-foreground">
          {label}
        </span>
        <span className="text-xs leading-relaxed text-[#6b7280] dark:text-muted-foreground">
          {description}
        </span>
      </span>

      <span
        aria-hidden="true"
        className={cn(
          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition",
          selected
            ? "border-[#2563eb] bg-[#2563eb] text-white"
            : "border-[#d1d5db] bg-white"
        )}
      >
        {selected && <Check className="h-3 w-3" />}
      </span>
    </button>
  );
}
