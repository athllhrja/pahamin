import { cn } from "@/lib/utils";

interface IconProps {
  className?: string;
  size?: number;
}

export function ExcelIcon({ className, size = 40 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <rect x="2" y="2" width="36" height="36" rx="8" fill="#107C41" />
      <path
        d="M21 6H34V34H21V6Z"
        fill="#185C37"
        fillOpacity="0.45"
      />
      <path
        d="M21 13H34M21 20H34M21 27H34M27.5 6V34"
        stroke="#FFFFFF"
        strokeOpacity="0.32"
        strokeWidth="1.25"
      />
      <path
        d="M11.5 13.5L21.5 26.5M21.5 13.5L11.5 26.5"
        stroke="#FFFFFF"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
