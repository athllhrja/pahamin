"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { AppHeader } from "@/components/layout/app-header";
import {
  AppSidebar,
  type SidebarDocumentItem,
} from "@/components/layout/app-sidebar";
import { useRuangPahamStore } from "@/lib/stores/ruang-paham-store";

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
  documents,
  onSelectDoc,
  onNewSession,
  containerClassName = "flex h-screen w-full overflow-hidden bg-[#f8fafc] dark:bg-background",
  children,
}: WorkspaceShellProps) {
  const router = useRouter();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const storeDocuments = useRuangPahamStore((state) => state.documents);
  const selectDocument = useRuangPahamStore((state) => state.selectDocument);
  const startNewSession = useRuangPahamStore((state) => state.startNewSession);

  const sidebarDocuments =
    documents && documents.length > 0 ? documents : storeDocuments;

  const handleSelectDoc =
    onSelectDoc ??
    ((docId: string) => {
      void selectDocument(docId);
      router.push("/ruang-paham");
    });

  const handleNewSession =
    onNewSession ??
    (() => {
      startNewSession();
      router.push("/ruang-paham");
    });

  return (
    <div className={containerClassName}>
      <AppSidebar
        isCollapsed={isCollapsed}
        onToggle={() => setIsCollapsed((prev) => !prev)}
        documents={sidebarDocuments}
        activeDocId={null}
        onSelectDoc={handleSelectDoc}
        onNewSession={handleNewSession}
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
