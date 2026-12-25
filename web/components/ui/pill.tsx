import { Check, UserRound } from "lucide-react";
import type { HeroPillIconVariant } from "@/content/landing";
import { cn } from "@/lib/utils";

interface PillProps {
  label: string;
  icon?: HeroPillIconVariant;
  className?: string;
}

export function Pill({ label, icon = "none", className }: PillProps) {
  return (
    <div
      className={cn(
        "inline-flex w-fit items-center gap-2 rounded-full bg-white px-5 py-3 text-[15px] leading-none font-medium whitespace-nowrap text-[#0A0A0A] shadow-[0_4px_16px_rgba(0,0,0,0.08)] transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-0.5 hover:shadow-[0_8px_22px_rgba(0,0,0,0.12)] motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        className
      )}
    >
      {icon === "user" && (
        <span className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-[#2563EB] text-white">
          <UserRound className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      )}
      {icon === "check" && (
        <span className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-[#22C55E] text-white">
          <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
        </span>
      )}
      <span>{label}</span>
    </div>
  );
}
