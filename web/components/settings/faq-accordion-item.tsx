"use client";

import { ChevronDown } from "lucide-react";
import type { FaqItem } from "@/components/settings/settings-data";
import { cn } from "@/lib/utils";

interface FaqAccordionItemProps {
  item: FaqItem;
  isOpen: boolean;
  onToggle: () => void;
}

export function FaqAccordionItem({
  item,
  isOpen,
  onToggle,
}: FaqAccordionItemProps) {
  return (
    <div className="rounded-2xl border border-[#e5e7eb] bg-white shadow-xs transition-shadow duration-200 hover:shadow-sm dark:border-border dark:bg-card">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={onToggle}
        className="flex w-full cursor-pointer items-center justify-between gap-3 p-5 text-left"
      >
        <span className="text-sm font-bold text-[#111827] dark:text-foreground">
          {item.question}
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-[#6b7280] transition-transform duration-300 ease-out",
            isOpen && "rotate-180"
          )}
        />
      </button>
      <div
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-300 ease-out",
          isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        )}
      >
        <div className="overflow-hidden">
          <p className="px-5 pb-5 text-sm leading-relaxed text-[#4b5563] dark:text-muted-foreground">
            {item.answer}
          </p>
        </div>
      </div>
    </div>
  );
}
