"use client";

import Image from "next/image";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarBrandProps {
  collapsed: boolean;
  isMobileDrawer: boolean;
  onToggle: () => void;
  onNewSession: () => void;
  onCloseMobile?: () => void;
}

export function SidebarBrand({
  collapsed,
  isMobileDrawer,
  onToggle,
  onNewSession,
  onCloseMobile,
}: SidebarBrandProps) {
  return (
    <div
      className={cn(
        "flex h-16 items-center border-b border-[#f3f4f6] dark:border-border",
        collapsed ? "justify-center px-2" : "justify-between px-5"
      )}
    >
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => {
            onNewSession();
            onCloseMobile?.();
          }}
          aria-label="Logo PahaMIn"
          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-xl bg-[#2563eb] transition-transform duration-150 hover:scale-105 active:scale-95 focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none"
        >
          <Image
            src="/logo_pahamin.png"
            alt="PahaMIn Logo"
            width={36}
            height={36}
            className="h-full w-full object-contain"
          />
        </button>
        {!collapsed && (
          <button
            type="button"
            onClick={() => {
              onNewSession();
              onCloseMobile?.();
            }}
            className="cursor-pointer rounded-lg text-xl font-bold tracking-tight text-[#2563eb] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none"
          >
            PahamIn
          </button>
        )}
      </div>

      {!collapsed && (
        <button
          type="button"
          onClick={isMobileDrawer ? onCloseMobile : onToggle}
          aria-label={isMobileDrawer ? "Tutup menu" : "Ciutkan sidebar"}
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#6b7280] transition hover:bg-[#f3f4f6] hover:text-[#111827] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none dark:text-muted-foreground dark:hover:bg-accent dark:hover:text-foreground"
        >
          {isMobileDrawer ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>
      )}
    </div>
  );
}
