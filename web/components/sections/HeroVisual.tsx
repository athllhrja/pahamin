import type { ComponentType } from "react";
import {
  LANDING_CONTENT,
  type LandingHeroVisualContent,
} from "@/content/landing";
import { Pill } from "@/components/ui/pill";
import { ExcelIcon } from "@/components/ui/icons/ExcelIcon";
import { AppIcon } from "@/components/ui/icons/AppIcon";
import { WordIcon } from "@/components/ui/icons/WordIcon";
import { PdfIcon } from "@/components/ui/icons/PdfIcon";
import { PowerPointIcon } from "@/components/ui/icons/PowerPointIcon";
import { LaptopMockup } from "@/components/sections/LaptopMockup";
import { Reveal } from "@/components/sections/Reveal";
import { cn } from "@/lib/utils";

interface HeroVisualProps {
  content?: LandingHeroVisualContent;
}

interface FloatingIconComponentProps {
  className?: string;
  size?: number;
}

const FLOATING_ICON_STYLES: Record<string, string> = {
  excel: "hidden md:flex left-[-5%] top-[22%] -rotate-8 animate-float",
  app: "flex left-1 md:left-[-3%] top-[52%] -rotate-10 animate-float-delay-1",
  word: "flex left-[2%] bottom-[6%] rotate-8 animate-float-delay-2",
  pdf: "hidden md:flex right-[1%] top-[16%] rotate-10 animate-float-delay-3",
  powerpoint: "flex right-[2%] bottom-[12%] -rotate-8 animate-float-delay-4",
};

const FLOATING_ICON_COMPONENTS: Record<
  string,
  ComponentType<FloatingIconComponentProps>
> = {
  excel: ExcelIcon,
  app: AppIcon,
  word: WordIcon,
  pdf: PdfIcon,
  powerpoint: PowerPointIcon,
};

export function HeroVisual({
  content = LANDING_CONTENT.heroVisual,
}: HeroVisualProps) {
  const { pills, floatingIcons } = content;

  return (
    <section className="w-full px-6 pt-8 md:px-10 md:pt-28 lg:px-14 lg:pt-32">
      <Reveal delayMs={100}>
        <div className="hero-visual-gradient relative mx-auto flex h-auto w-full max-w-[1200px] flex-col justify-between overflow-visible rounded-[40px] p-6 pb-0 md:h-[320px] md:p-8">
          <div className="z-10 flex flex-col items-start gap-3 md:absolute md:top-1/2 md:left-8 md:max-w-[45%] md:-translate-y-1/2">
            {pills.map((pill) => (
              <Pill
                key={pill.id}
                label={pill.label}
                icon={pill.icon}
                className={pill.id === "matrix" ? "md:ml-24" : undefined}
              />
            ))}
          </div>

          <div className="pointer-events-none relative z-[5] mt-8 w-full transition-transform duration-500 ease-out md:absolute md:right-0 md:bottom-0 md:mt-0 md:w-[64%]">
            <LaptopMockup />

            {floatingIcons.map((icon) => {
              const IconComponent = FLOATING_ICON_COMPONENTS[icon.id];
              if (!IconComponent) return null;

              return (
                <div
                  key={icon.id}
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute z-20 h-10 w-10 items-center justify-center rounded-xl bg-white p-1.5 shadow-[0_12px_28px_rgba(15,23,42,0.14)] md:h-14 md:w-14 md:p-2.5 lg:h-16 lg:w-16",
                    FLOATING_ICON_STYLES[icon.id]
                  )}
                >
                  <IconComponent size={40} className="h-full w-full" />
                </div>
              );
            })}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
