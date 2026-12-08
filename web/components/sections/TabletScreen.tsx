"use client";

import { useEffect, useRef } from "react";
import {
  Bell,
  LayoutGrid,
  ListChecks,
  MessageSquare,
  Mic,
  Shuffle,
  SquarePlus,
} from "lucide-react";
import type {
  TabletScreenContent,
  TabletSidebarIconKey,
} from "@/content/landing";
import { cn } from "@/lib/utils";

const CANVAS_WIDTH = 720;

const SIDEBAR_ICONS: Record<TabletSidebarIconKey, typeof SquarePlus> = {
  squarePlus: SquarePlus,
  layoutGrid: LayoutGrid,
  listChecks: ListChecks,
  messageSquare: MessageSquare,
};

interface TabletScreenProps {
  content: TabletScreenContent;
}

export function TabletScreen({ content }: TabletScreenProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }

    const updateScale = (width: number) => {
      if (width > 0) {
        container.style.setProperty(
          "--tablet-scale",
          String(width / CANVAS_WIDTH)
        );
      }
    };

    updateScale(container.getBoundingClientRect().width);

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        updateScale(entry.contentRect.width);
      }
    });

    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  const ConfigIcon = SIDEBAR_ICONS[content.configItem.icon];

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="relative h-full w-full overflow-hidden bg-white font-sans select-none"
    >
      <div className="flex h-[540px] w-[720px] origin-top-left transform-[scale(var(--tablet-scale,0.55))] bg-white">
        <aside className="flex w-[30%] shrink-0 flex-col border-r border-[#E5E7EB] bg-white px-4 py-5">
          <div className="flex items-center gap-2.5 px-2">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#2563EB] text-white">
              <Shuffle className="h-4 w-4" strokeWidth={2.3} />
            </span>
            <span className="text-[16px] font-bold tracking-tight text-[#2563EB]">
              {content.brand}
            </span>
          </div>

          <nav className="mt-5 flex flex-col gap-1">
            {content.navItems.map((item) => {
              const IconComponent = SIDEBAR_ICONS[item.icon];

              return (
                <div
                  key={item.id}
                  className={cn(
                    "flex items-center gap-2.5 px-2.5 py-2 text-[12px]",
                    item.isActive
                      ? "rounded-r-lg border-l-[3px] border-[#2563EB] bg-[#EEF4FF] font-semibold text-[#2563EB]"
                      : "rounded-lg font-medium text-[#4B5563]"
                  )}
                >
                  <IconComponent className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </div>
              );
            })}
          </nav>

          <div className="mt-5 flex flex-col gap-1">
            <span className="px-2.5 text-[11px] font-bold text-[#111827]">
              {content.configLabel}
            </span>
            <div className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[12px] font-medium text-[#4B5563]">
              <ConfigIcon className="h-4 w-4 shrink-0" />
              <span className="truncate">{content.configItem.label}</span>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-1">
            <span className="px-2.5 text-[11px] font-bold text-[#111827]">
              {content.conversationsLabel}
            </span>
            <div className="flex flex-col gap-0.5">
              {content.conversations.map((conversation) => (
                <p
                  key={conversation}
                  className="truncate px-2.5 py-1 text-[11px] text-[#6B7280]"
                >
                  {conversation}
                </p>
              ))}
            </div>
          </div>
        </aside>

        <div className="relative flex flex-1 flex-col overflow-hidden bg-white px-8 py-5">
          <div className="flex items-center justify-end gap-3">
            <Bell className="h-4 w-4 text-[#6B7280]" />
            <span className="h-6 w-6 rounded-full bg-[#BFDBFE]" />
          </div>

          <div className="relative flex flex-1 flex-col items-center justify-center text-center">
            <div className="pointer-events-none absolute inset-x-4 top-1/2 flex -translate-y-1/2 items-center justify-center opacity-50">
              <span className="h-28 w-28 -translate-x-4 rounded-full bg-pink-200 blur-3xl" />
              <span className="h-28 w-28 rounded-full bg-amber-200 blur-3xl" />
              <span className="h-28 w-28 translate-x-4 rounded-full bg-blue-200 blur-3xl" />
            </div>

            <p className="relative text-[28px] leading-tight font-bold tracking-tight text-[#1E3A8A]">
              {content.heroTitle}
            </p>
            <p className="relative mt-1.5 text-[12px] text-[#6B7280]">
              {content.heroSubtitle}
            </p>

            <div className="relative mt-6 flex w-full max-w-[400px] items-center justify-between rounded-full border border-[#E5E7EB] bg-white py-1.5 pr-3 pl-4 shadow-[0_6px_20px_rgba(15,23,42,0.06)]">
              <span className="text-[12px] text-[#9CA3AF]">
                {content.inputPlaceholder}
              </span>
              <div className="flex items-center gap-2.5">
                <span className="rounded-full bg-[#2563EB] px-3 py-1 text-[11px] font-semibold text-white">
                  {content.addButtonLabel}
                </span>
                <Mic className="h-4 w-4 text-[#6B7280]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
