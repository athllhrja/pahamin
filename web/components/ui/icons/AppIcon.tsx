import { Shuffle } from "lucide-react";
import { cn } from "@/lib/utils";

interface IconProps {
  className?: string;
  size?: number;
}

export function AppIcon({ className, size = 40 }: IconProps) {
  const glyphSize = Math.round(size * 0.55);

  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#2563EB] text-white",
        className
      )}
    >
      <Shuffle size={glyphSize} strokeWidth={2.4} aria-hidden="true" />
    </span>
  );
}
