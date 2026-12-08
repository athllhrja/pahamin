"use client";

import { useRef, useState } from "react";
import Image from "next/image";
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
import { cn } from "@/lib/utils";

const TAB_ICONS: Record<ShowcaseTabIconKey, typeof GraduationCap> = {
  graduationCap: GraduationCap,
  clipboardList: ClipboardList,
  barChart3: BarChart3,
  folderInput: FolderInput,
};

interface FeatureShowcaseProps {
  content?: LandingShowcaseContent;
}

export function FeatureShowcase({
  content = LANDING_CONTENT.showcase,
}: FeatureShowcaseProps) {
  const { title, description, defaultTabId, tabs } = content;
  const [activeTabId, setActiveTabId] = useState<string>(defaultTabId);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    let nextIndex = index;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      nextIndex = (index + 1) % tabs.length;
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      nextIndex = (index - 1 + tabs.length) % tabs.length;
    } else if (event.key === "Home") {
      event.preventDefault();
      nextIndex = 0;
    } else if (event.key === "End") {
      event.preventDefault();
      nextIndex = tabs.length - 1;
    } else {
      return;
    }

    setActiveTabId(tabs[nextIndex].id);
    tabRefs.current[nextIndex]?.focus();
  };

  return (
    <section className="w-full px-6 pt-10 pb-16 md:px-10 lg:px-14">
      <div className="shadow-card-cool relative grid grid-cols-1 items-center gap-12 overflow-visible rounded-[32px] bg-white p-8 md:p-16 lg:grid-cols-[55%_45%]">
        <div className="flex flex-col">
          <h2 className="text-[24px] leading-snug font-bold text-black md:text-[28px]">
            {title}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#6B7280]">
            {description}
          </p>

          <div
            role="tablist"
            aria-orientation="vertical"
            aria-label="Fitur Ruang Paham"
            className="mt-10 flex flex-col gap-4"
          >
            {tabs.map((tab, index) => {
              const IconComponent = TAB_ICONS[tab.icon];
              const isActive = tab.id === activeTabId;

              return (
                <button
                  key={tab.id}
                  ref={(element) => {
                    tabRefs.current[index] = element;
                  }}
                  type="button"
                  role="tab"
                  id={`showcase-tab-${tab.id}`}
                  aria-selected={isActive}
                  aria-controls={`showcase-panel-${tab.id}`}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => setActiveTabId(tab.id)}
                  onKeyDown={(event) => handleKeyDown(event, index)}
                  className={cn(
                    "flex w-full cursor-pointer items-center gap-3.5 rounded-xl px-5 py-3 text-left text-base transition",
                    isActive
                      ? "bg-white font-semibold text-[#111827] shadow-[0_8px_24px_rgba(15,23,42,0.08)]"
                      : "bg-transparent font-medium text-[#6B7280] hover:text-[#374151]"
                  )}
                >
                  <IconComponent
                    className={cn(
                      "h-5 w-5 shrink-0 transition",
                      isActive ? "text-[#2563EB]" : "text-[#9CA3AF]"
                    )}
                  />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative flex min-h-[340px] items-center justify-center lg:-mb-24 lg:min-h-[440px]">
          {tabs.map((tab) => {
            const isActive = tab.id === activeTabId;

            return (
              <div
                key={tab.id}
                role="tabpanel"
                id={`showcase-panel-${tab.id}`}
                aria-labelledby={`showcase-tab-${tab.id}`}
                aria-hidden={!isActive}
                className={cn(
                  "absolute inset-0 flex items-center justify-center transition-opacity duration-300",
                  isActive
                    ? "opacity-100"
                    : "pointer-events-none opacity-0"
                )}
              >
                <Image
                  src={tab.imageSrc}
                  alt={tab.imageAlt}
                  width={440}
                  height={508}
                  className="h-auto w-[280px] rotate-3 drop-shadow-[0_24px_40px_rgba(15,23,42,0.18)] sm:w-[340px] lg:w-[410px]"
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
