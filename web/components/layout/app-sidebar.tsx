"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CircleUserRound,
  LayoutGrid,
  ListTodo,
  Menu,
  SquarePlus,
  X,
} from "lucide-react";
import { cn } from "cn";
import { SidebarDocumentList } from "@/components/layout/sidebar-document-list";
import type { DocumentStatus, SummaryData } from "@/lib/ai/client";
import { useUiStore } from "@/stores/use-ui-store";

export interface SidebarDocumentItem {
  id: string;
  title: string;
  status: DocumentStatus;
  storagePath?: string;
  pageCount?: number | null;
  errorCode?: string | null;
  summary?: SummaryData | null;
}

interface AppSidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
  documents: SidebarDocumentItem[];
  activeDocId: string | null;
  onSelectDoc: (docId: string) => void;
  onNewSession: () => void;
  onDeleteDoc?: (docId: string) => Promise<void> | void;
  hasMoreDocuments?: boolean;
  loadingMoreDocs?: boolean;
  onLoadMoreDocuments?: () => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export function AppSidebar({
  isCollapsed,
  onToggle,
  documents,
  activeDocId,
  onSelectDoc,
  onNewSession,
  onDeleteDoc,
  hasMoreDocuments = false,
  loadingMoreDocs = false,
  onLoadMoreDocuments,
  mobileOpen = false,
  onCloseMobile,
}: AppSidebarProps) {
  const pathname = usePathname();
  const mobileNavOpen = useUiStore((state) => state.mobileNavOpen);
  const closeMobileNav = useUiStore((state) => state.closeMobileNav);
  const isRuangPaham = pathname === "/ruang-paham" || pathname === "/";
  const isMatrix = pathname.startsWith("/matrix") || pathname.startsWith("/tugas");
  const isSettings =
    pathname.startsWith("/settings") ||
    pathname.startsWith("/pengaturan") ||
    pathname.startsWith("/bantuan");

  const navItemClass = (active: boolean) =>
    cn(
      "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition",
      isCollapsed && "md:justify-center md:px-0",
      active
        ? "border-l-[3px] border-[#2563eb] bg-[#eff6ff] font-semibold text-[#2563eb] dark:bg-accent dark:text-foreground"
        : "text-[#6b7280] hover:bg-[#f3f4f6] hover:text-[#111827] dark:text-muted-foreground dark:hover:bg-accent dark:hover:text-foreground"
    );

  return (
    <>
      {mobileNavOpen && (
        <button
          type="button"
          aria-label="Tutup menu navigasi"
          onClick={closeMobileNav}
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
        />
      )}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[260px] shrink-0 flex-col border-r border-[#e5e7eb] bg-white transition-all duration-300 md:static md:translate-x-0 dark:border-border dark:bg-card",
          mobileNavOpen ? "translate-x-0" : "-translate-x-full",
          isCollapsed ? "md:w-[76px]" : "md:w-[260px]"
        )}
      >
        <div
          className={cn(
            "flex h-16 items-center border-b border-[#f3f4f6] dark:border-border",
            isCollapsed ? "justify-between px-5 md:justify-center md:px-2" : "justify-between px-5"
          )}
        >
          <button
            type="button"
            onClick={() => {
              if (isCollapsed) onToggle();
              else onNewSession();
              closeMobileNav();
            }}
            className="flex cursor-pointer items-center gap-2.5 text-left"
            title={isCollapsed ? "Buka Sidebar" : "PahaMIn"}
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#2563eb]">
              <img src="/logo_pahamin.png" alt="PahaMIn Logo" className="h-full w-full object-contain" />
            </div>
            <span className={cn("text-xl font-bold tracking-tight text-[#2563eb]", isCollapsed && "md:hidden")}>
              PahamIn
            </span>
          </button>

          <button
            type="button"
            onClick={closeMobileNav}
            aria-label="Tutup sidebar"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#6b7280] hover:bg-[#f3f4f6] md:hidden dark:text-muted-foreground dark:hover:bg-accent"
          >
            <X className="h-5 w-5" />
          </button>

          {!isCollapsed && (
            <button
              type="button"
              onClick={onToggle}
              aria-label="Ciutkan sidebar"
              className="hidden h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#6b7280] transition hover:bg-[#f3f4f6] hover:text-[#111827] md:flex dark:text-muted-foreground dark:hover:bg-accent dark:hover:text-foreground"
            >
              <Menu className="h-5 w-5" />
            </button>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-3 py-4">
          <nav className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => { onNewSession(); closeMobileNav(); }}
              title={isCollapsed ? "Notebook baru" : undefined}
              className={cn("cursor-pointer text-left", navItemClass(false))}
            >
              <SquarePlus className="h-4 w-4 shrink-0" />
              <span className={cn(isCollapsed && "md:hidden")}>Notebook baru</span>
            </button>

            <Link
              href="/ruang-paham"
              onClick={() => { onNewSession(); closeMobileNav(); }}
              title={isCollapsed ? "Ruang Paham" : undefined}
              className={navItemClass(isRuangPaham)}
            >
              <LayoutGrid className="h-4 w-4 shrink-0" />
              <span className={cn(isCollapsed && "md:hidden")}>Ruang Paham</span>
            </Link>

            <Link
              href="/matrix"
              onClick={closeMobileNav}
              title={isCollapsed ? "Matriks Tugas" : undefined}
              className={navItemClass(isMatrix)}
            >
              <ListTodo className="h-4 w-4 shrink-0" />
              <span className={cn(isCollapsed && "md:hidden")}>Matriks Tugas</span>
            </Link>
          </nav>

          {(!isCollapsed || mobileNavOpen) && (
            <div className={cn(isCollapsed && "md:hidden")}>
              <SidebarDocumentList
                documents={documents}
                activeDocId={activeDocId}
                onSelectDoc={(id) => { onSelectDoc(id); closeMobileNav(); }}
                onDeleteDoc={onDeleteDoc}
              />
            </div>
          )}
        </div>

        <div className="border-t border-[#e5e7eb] p-3 dark:border-border">
          <Link
            href="/settings"
            onClick={closeMobileNav}
            title={isCollapsed ? "Setelan & bantuan" : undefined}
            className={navItemClass(isSettings)}
          >
            <CircleUserRound className="h-4 w-4 shrink-0" />
            <span className={cn(isCollapsed && "md:hidden")}>Setelan &amp; bantuan</span>
          </Link>
        </div>
      </aside>
    </>
  );
}
