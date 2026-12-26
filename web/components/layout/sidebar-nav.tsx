"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookMarked,
  LayoutGrid,
  ListTodo,
  MessageSquareText,
  SquarePlus,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarNavProps {
  collapsed: boolean;
  onNewSession: () => void;
  onOpenRuangPaham?: () => void;
  onNavigate?: () => void;
}

export function SidebarNav({
  collapsed,
  onNewSession,
  onOpenRuangPaham,
  onNavigate,
}: SidebarNavProps) {
  const pathname = usePathname();
  const isRuangPaham = pathname === "/ruang-paham" || pathname === "/";
  const isMatrix = pathname.startsWith("/matrix") || pathname.startsWith("/tugas");
  const isAcademic = pathname.startsWith("/mata-kuliah");
  const isProductivity = pathname.startsWith("/produktivitas");
  const isChatSettings = pathname.startsWith("/pengaturan/chat");

  return (
    <>
      <nav aria-label="Menu utama" className="flex flex-col gap-1">
        <button
          type="button"
          onClick={() => {
            onNewSession();
            onNavigate?.();
          }}
          title={collapsed ? "Notebook baru" : undefined}
          className={cn(
            "flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#6b7280] transition hover:bg-[#f3f4f6] hover:text-[#111827] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none dark:text-muted-foreground dark:hover:bg-accent dark:hover:text-foreground",
            collapsed && "justify-center px-0"
          )}
        >
          <SquarePlus className="h-4 w-4 shrink-0" />
          {!collapsed && <span>Notebook baru</span>}
        </button>

        <Link
          href="/ruang-paham"
          onClick={() => {
            onOpenRuangPaham?.();
            onNavigate?.();
          }}
          aria-current={isRuangPaham ? "page" : undefined}
          title={collapsed ? "Ruang Paham" : undefined}
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none",
            collapsed && "justify-center px-0",
            isRuangPaham
              ? "border-l-[3px] border-[#2563eb] bg-[#eff6ff] font-semibold text-[#2563eb] dark:bg-accent dark:text-foreground"
              : "text-[#6b7280] hover:bg-[#f3f4f6] hover:text-[#111827] dark:text-muted-foreground dark:hover:bg-accent dark:hover:text-foreground"
          )}
        >
          <LayoutGrid className="h-4 w-4 shrink-0" />
          {!collapsed && <span>Ruang Paham</span>}
        </Link>

        <Link
          href="/matrix"
          onClick={onNavigate}
          aria-current={isMatrix ? "page" : undefined}
          title={collapsed ? "Matriks Tugas" : undefined}
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none",
            collapsed && "justify-center px-0",
            isMatrix
              ? "border-l-[3px] border-[#2563eb] bg-[#eff6ff] font-semibold text-[#2563eb] dark:bg-accent dark:text-foreground"
              : "text-[#6b7280] hover:bg-[#f3f4f6] hover:text-[#111827] dark:text-muted-foreground dark:hover:bg-accent dark:hover:text-foreground"
          )}
        >
          <ListTodo className="h-4 w-4 shrink-0" />
          {!collapsed && <span>Matriks Tugas</span>}
        </Link>

        <Link
          href="/mata-kuliah"
          onClick={onNavigate}
          aria-current={isAcademic ? "page" : undefined}
          title={collapsed ? "Mata Kuliah" : undefined}
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none",
            collapsed && "justify-center px-0",
            isAcademic
              ? "border-l-[3px] border-[#2563eb] bg-[#eff6ff] font-semibold text-[#2563eb] dark:bg-accent dark:text-foreground"
              : "text-[#6b7280] hover:bg-[#f3f4f6] hover:text-[#111827] dark:text-muted-foreground dark:hover:bg-accent dark:hover:text-foreground"
          )}
        >
          <BookMarked className="h-4 w-4 shrink-0" />
          {!collapsed && <span>Mata Kuliah</span>}
        </Link>

        <Link
          href="/produktivitas"
          onClick={onNavigate}
          aria-current={isProductivity ? "page" : undefined}
          title={collapsed ? "Produktivitas" : undefined}
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none",
            collapsed && "justify-center px-0",
            isProductivity
              ? "border-l-[3px] border-[#2563eb] bg-[#eff6ff] font-semibold text-[#2563eb] dark:bg-accent dark:text-foreground"
              : "text-[#6b7280] hover:bg-[#f3f4f6] hover:text-[#111827] dark:text-muted-foreground dark:hover:bg-accent dark:hover:text-foreground"
          )}
        >
          <BarChart3 className="h-4 w-4 shrink-0" />
          {!collapsed && <span>Produktivitas</span>}
        </Link>
      </nav>

      <div className="flex flex-col gap-1">
        {!collapsed && (
          <span className="px-3 pb-1 text-xs font-semibold text-[#374151] dark:text-muted-foreground">
            Konfigurasi
          </span>
        )}
        <Link
          href="/pengaturan/chat"
          onClick={onNavigate}
          aria-current={isChatSettings ? "page" : undefined}
          title={collapsed ? "Chat" : undefined}
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none",
            collapsed && "justify-center px-0",
            isChatSettings
              ? "border-l-[3px] border-[#2563eb] bg-[#eff6ff] font-semibold text-[#2563eb] dark:bg-accent dark:text-foreground"
              : "text-[#6b7280] hover:bg-[#f3f4f6] hover:text-[#111827] dark:text-muted-foreground dark:hover:bg-accent dark:hover:text-foreground"
          )}
        >
          <MessageSquareText className="h-4 w-4 shrink-0" />
          {!collapsed && <span>Chat</span>}
        </Link>
      </div>
    </>
  );
}
