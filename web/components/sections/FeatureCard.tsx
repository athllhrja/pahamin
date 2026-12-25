import type { FeatureCardShadowVariant } from "@/content/landing";
import { cn } from "@/lib/utils";

interface FeatureCardProps {
  title: string;
  description: string;
  shadowVariant: FeatureCardShadowVariant;
}

export function FeatureCard({
  title,
  description,
  shadowVariant,
}: FeatureCardProps) {
  return (
    <article
      className={cn(
        "flex h-full flex-col rounded-[32px] bg-white p-8 transition-all duration-300 ease-out hover:-translate-y-1.5 md:p-12",
        shadowVariant === "warm" ? "shadow-card-warm" : "shadow-card-cool"
      )}
    >
      <h2 className="text-[24px] leading-snug font-bold text-black md:text-[28px]">
        {title}
      </h2>
      <p className="mt-4 text-base leading-relaxed text-[#6B7280]">
        {description}
      </p>
    </article>
  );
}
