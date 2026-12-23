import { cn } from "@/lib/utils";

interface IconProps {
  className?: string;
  size?: number;
}

export function PowerPointIcon({ className, size = 40 }: IconProps) {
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
      <circle cx="20" cy="20" r="18" fill="#D24726" />
      <path
        d="M20 2A18 18 0 0 1 38 20H20V2Z"
        fill="#FFFFFF"
        fillOpacity="0.18"
      />
      <path
        d="M15 27.5V12.5H21.2C24.1 12.5 26 14.2 26 16.9C26 19.6 24.1 21.3 21.2 21.3H15"
        stroke="#FFFFFF"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
