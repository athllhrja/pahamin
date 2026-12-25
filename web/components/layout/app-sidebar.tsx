"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CircleUserRound, Menu, X } from "lucide-react";
import { AdminLogo } from "@/components/admin/AdminLogo";
import { SidebarDocuments } from "@/components/layout/sidebar-documents";
import { SidebarNav } from "@/components/layout/sidebar-nav";
import type { DocumentItem } from "@/lib/stores/ruang-paham-store";
import { cn } from "@/lib/utils";

export type SidebarDocumentItem = DocumentItem;

interface AppSidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
  documents: SidebarDocumentItem[];
  activeDocId: string | null;
  onSelectDoc: (docId: string) => void;
  onNewSession: () => void;
  onDeleteDoc?: (doc: SidebarDocumentItem) => Promise<void> | void;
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
  const isSettings =
    pathname.startsWith("/settings") ||
    pathname.startsWith("/pengaturan") ||
    pathname.startsWith("/bantuan");

  const renderSidebarBody = (collapsed: boolean, isMobileDrawer: boolean) => {
    const closeIfMobile = isMobileDrawer ? onCloseMobile : undefined;

    return (
      <div className="flex h-full flex-col bg-white dark:bg-card">
        <div
          className={cn(
            "flex h-16 items-center border-b border-[#f3f4f6] dark:border-border",
            collapsed ? "justify-center px-2" : "justify-between px-5"
          )}
        >
          <div className="flex items-center gap-2.5">
            <AdminLogo className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-xl bg-[#2563eb]">
              <Image
                src="/logo_pahamin.png"
                alt="PahaMIn Logo"
                width={36}
                height={36}
                className="h-full w-full object-contain"
              />
            </AdminLogo>
            {!collapsed && (
              <button
                type="button"
                onClick={() => {
                  onNewSession();
                  closeIfMobile?.();
                }}
                className="cursor-pointer text-xl font-bold tracking-tight text-[#2563eb]"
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
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#6b7280] transition hover:bg-[#f3f4f6] hover:text-[#111827] dark:text-muted-foreground dark:hover:bg-accent dark:hover:text-foreground"
            >
              {isMobileDrawer ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-3 py-4">
          {collapsed && (
            <button type="button" onClick={onToggle} aria-label="Buka sidebar" className="mx-auto cursor-pointer p-2 text-muted-foreground">
              <Menu className="size-5" />
            </button>
          )}
          <SidebarNav
            collapsed={collapsed}
            onNewSession={onNewSession}
            onNavigate={closeIfMobile}
          />
          {!collapsed && (
            <SidebarDocuments
              documents={documents}
              activeDocId={activeDocId}
              onSelectDoc={(docId) => {
                onSelectDoc(docId);
                closeIfMobile?.();
              }}
              onDeleteDoc={onDeleteDoc}
              hasMoreDocuments={hasMoreDocuments}
              loadingMoreDocs={loadingMoreDocs}
              onLoadMoreDocuments={onLoadMoreDocuments}
            />
          )}
        </div>

        <div className="border-t border-[#e5e7eb] p-3 dark:border-border">
          <Link
            href="/settings"
            onClick={closeIfMobile}
            title={collapsed ? "Setelan & bantuan" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition",
              collapsed && "justify-center px-0",
              isSettings
                ? "border-l-[3px] border-[#2563eb] bg-[#eff6ff] font-semibold text-[#2563eb] dark:bg-accent dark:text-foreground"
                : "text-[#6b7280] hover:bg-[#f3f4f6] hover:text-[#111827] dark:text-muted-foreground dark:hover:bg-accent dark:hover:text-foreground"
            )}
          >
            <CircleUserRound className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Setelan &amp; bantuan</span>}
          </Link>
        </div>
      </div>
    );
  };

  return (
    <>
      <aside
        className={cn(
          "hidden shrink-0 flex-col border-r border-[#e5e7eb] bg-white transition-all duration-300 md:flex dark:border-border dark:bg-card",
          isCollapsed ? "w-[76px]" : "w-[260px]"
        )}
      >
        {renderSidebarBody(isCollapsed, false)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <button
            type="button"
            aria-label="Tutup navigasi"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/30 backdrop-blur-[1px]"
          />
          <aside className="relative z-10 flex h-full w-[260px] flex-col border-r border-[#e5e7eb] bg-white shadow-xl dark:border-border dark:bg-card">
            {renderSidebarBody(false, true)}
          </aside>
        </div>
      )}
    </>
  );
}
