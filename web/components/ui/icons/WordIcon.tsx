import { cn } from "@/lib/utils";

interface IconProps {
  className?: string;
  size?: number;
}

export function WordIcon({ className, size = 40 }: IconProps) {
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
      <rect x="2" y="2" width="36" height="36" rx="8" fill="#185ABD" />
      <path
        d="M23 11H33M23 16.5H33M23 22H33M23 27.5H30"
        stroke="#FFFFFF"
        strokeOpacity="0.32"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M9.5 13.5L13 26.5L16.5 16.5L20 26.5L23.5 13.5"
        stroke="#FFFFFF"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
