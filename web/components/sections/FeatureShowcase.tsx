"use client";

import { useState } from "react";
import {
  BarChart3,
  ClipboardList,
  FolderInput,
  GraduationCap,
} from "lucide-react";
import {
  LANDING_CONTENT,
  type LandingShowcaseContent,
  type ShowcaseTabIconKey,
} from "@/content/landing";
import { Reveal } from "@/components/sections/Reveal";
import { TabletScreen } from "@/components/sections/TabletScreen";
import { cn } from "@/lib/utils";

const TAB_ICONS: Record<ShowcaseTabIconKey, typeof GraduationCap> = {
  graduationCap: GraduationCap,
  clipboardList: ClipboardList,
  barChart3: BarChart3,
  folderInput: FolderInput,
};

const HIGHLIGHT_TRANSLATE_CLASSES = [
  "transform-[translateY(0px)]",
  "transform-[translateY(68px)]",
  "transform-[translateY(136px)]",
  "transform-[translateY(204px)]",
];

interface FeatureShowcaseProps {
  content?: LandingShowcaseContent;
}

export function FeatureShowcase({
  content = LANDING_CONTENT.showcase,
}: FeatureShowcaseProps) {
  const { title, description, defaultTabId, tabs, tabletScreen } = content;
  const defaultIndex = Math.max(
    0,
    tabs.findIndex((tab) => tab.id === defaultTabId)
  );
  const [activeIndex, setActiveIndex] = useState<number>(defaultIndex);

  return (
    <section className="w-full px-6 pt-10 pb-16 md:px-10 lg:px-14">
      <Reveal>
        <div className="shadow-card-cool relative grid grid-cols-1 items-center gap-12 overflow-visible rounded-[32px] bg-white p-8 md:p-16 lg:grid-cols-[50%_50%]">
          <div className="flex flex-col">
            <h2 className="text-[24px] leading-snug font-bold text-black md:text-[28px]">
              {title}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#6B7280]">
              {description}
            </p>

            <div
              role="group"
              aria-label="Fitur Ruang Paham"
              className="relative mt-10 flex flex-col gap-3"
            >
              <div
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute top-0 right-0 left-0 h-14 rounded-xl bg-white shadow-[0_8px_24px_rgba(15,23,42,0.08)] transition-transform duration-300 ease-out",
                  HIGHLIGHT_TRANSLATE_CLASSES[activeIndex] ??
                    "transform-[translateY(0px)]"
                )}
              />

              {tabs.map((tab, index) => {
                const IconComponent = TAB_ICONS[tab.icon];
                const isActive = index === activeIndex;

                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={isActive}
                    onPointerEnter={() => setActiveIndex(index)}
                    onFocus={() => setActiveIndex(index)}
                    onPointerDown={() => setActiveIndex(index)}
                    className={cn(
                      "relative z-10 flex h-14 w-full cursor-pointer items-center gap-3.5 rounded-xl px-5 text-left text-base transition-colors duration-300",
                      isActive
                        ? "font-semibold text-[#0A0A0A]"
                        : "font-medium text-[#6B7280]"
                    )}
                  >
                    <IconComponent
                      className={cn(
                        "h-5 w-5 shrink-0 transition-colors duration-300",
                        isActive ? "text-[#2563EB]" : "text-[#6B7280]"
                      )}
                    />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="relative flex min-h-[300px] items-center justify-center lg:-mb-20 lg:min-h-[380px]">
            <div className="relative aspect-[4/3] w-full max-w-[340px] rotate-3 rounded-[24px] bg-[#0D1526] p-3 drop-shadow-[0_24px_40px_rgba(15,23,42,0.18)] transition-transform duration-500 ease-out hover:-translate-y-1 hover:rotate-1 sm:max-w-[420px] sm:p-3.5 lg:max-w-[460px]">
              <div className="relative h-full w-full overflow-hidden rounded-[12px] bg-white">
                <div className="absolute inset-0">
                  <TabletScreen content={tabletScreen} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
