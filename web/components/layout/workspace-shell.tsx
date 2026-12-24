"use client";

import { useState, type ReactNode } from "react";
import { AppHeader } from "@/components/layout/app-header";
import {
  AppSidebar,
  type SidebarDocumentItem,
} from "@/components/layout/app-sidebar";

interface WorkspaceShellProps {
  userEmail: string;
  displayName: string;
  documents?: SidebarDocumentItem[];
  onSelectDoc?: (docId: string) => void;
  onNewSession?: () => void;
  containerClassName?: string;
  children: ReactNode;
}

export function WorkspaceShell({
  userEmail,
  displayName,
  documents = [],
  onSelectDoc = () => {},
  onNewSession = () => {},
  containerClassName = "flex h-screen w-full overflow-hidden bg-[#f8fafc] dark:bg-background",
  children,
}: WorkspaceShellProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className={containerClassName}>
      <AppSidebar
        isCollapsed={isCollapsed}
        onToggle={() => setIsCollapsed((prev) => !prev)}
        documents={documents}
        activeDocId={null}
        onSelectDoc={onSelectDoc}
        onNewSession={onNewSession}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <AppHeader
          userEmail={userEmail}
          displayName={displayName}
          showBrand={isCollapsed}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />
        {children}
      </div>
    </div>
  );
}
