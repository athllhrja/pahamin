import { cn } from "@/lib/utils";

interface IconProps {
  className?: string;
  size?: number;
}

export function PdfIcon({ className, size = 40 }: IconProps) {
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
      <path
        d="M8 3H25L33 11V34C33 35.6569 31.6569 37 30 37H8C6.34315 37 5 35.6569 5 34V6C5 4.34315 6.34315 3 8 3Z"
        fill="#E2362B"
      />
      <path
        d="M25 3L33 11H27C25.8954 11 25 10.1046 25 9V3Z"
        fill="#FFFFFF"
        fillOpacity="0.4"
      />
      <path
        d="M11 15H27M11 19.5H27M11 24H22"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <text
        x="19"
        y="33.5"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="8.5"
        fontWeight="700"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
      >
        PDF
      </text>
    </svg>
  );
}
