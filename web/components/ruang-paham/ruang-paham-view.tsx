"use client";

import { useEffect, useRef, useState } from "react";
import { AppHeader } from "@/components/layout/app-header";
import {
  AppSidebar,
  type SidebarDocumentItem,
} from "@/components/layout/app-sidebar";
import { ChatWorkspace } from "@/components/ruang-paham/chat-workspace";
import { useMatrixRealtime } from "@/lib/hooks/use-matrix-realtime";
import type { MatrixTaskItem } from "@/lib/schemas/matrix";
import { useMatrixStore } from "@/lib/stores/matrix-store";
import {
  useRuangPahamStore,
  type ChatMessageItem,
} from "@/lib/stores/ruang-paham-store";

interface RuangPahamViewProps {
  userId: string;
  userEmail: string;
  displayName: string;
  initialDocuments: SidebarDocumentItem[];
  initialMessages?: ChatMessageItem[];
  initialTasks?: MatrixTaskItem[];
  hasMoreDocuments?: boolean;
}

export function RuangPahamView({
  userId,
  userEmail,
  displayName,
  initialDocuments,
  initialMessages,
  initialTasks = [],
  hasMoreDocuments = false,
}: RuangPahamViewProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const hydratedTasksRef = useRef(false);

  const documents = useRuangPahamStore((state) => state.documents);
  const activeDocId = useRuangPahamStore((state) => state.activeDocId);
  const sessionIntent = useRuangPahamStore((state) => state.sessionIntent);
  const storeHasMoreDocs = useRuangPahamStore(
    (state) => state.hasMoreDocuments
  );
  const loadingMoreDocs = useRuangPahamStore((state) => state.loadingMoreDocs);
  const hydrate = useRuangPahamStore((state) => state.hydrate);
  const loadMoreDocuments = useRuangPahamStore(
    (state) => state.loadMoreDocuments
  );
  const selectDocument = useRuangPahamStore((state) => state.selectDocument);
  const refreshProcessingDocuments = useRuangPahamStore(
    (state) => state.refreshProcessingDocuments
  );
  const startNewSession = useRuangPahamStore((state) => state.startNewSession);
  const resumeSession = useRuangPahamStore((state) => state.resumeSession);
  const deleteDocument = useRuangPahamStore((state) => state.deleteDocument);
  const hydrateTasks = useMatrixStore((state) => state.hydrate);

  const hasProcessingDocs = documents.some((doc) => doc.status === "PROCESSING");
  const resolvingInitialDoc =
    sessionIntent === "auto" &&
    activeDocId === null &&
    initialDocuments.length > 0;

  useEffect(() => {
    void hydrate(initialDocuments, hasMoreDocuments, initialMessages);
  }, [hydrate, initialDocuments, hasMoreDocuments, initialMessages]);

  useEffect(() => {
    if (hydratedTasksRef.current) {
      return;
    }
    hydratedTasksRef.current = true;
    hydrateTasks(initialTasks);
  }, [hydrateTasks, initialTasks]);

  useEffect(() => {
    if (userId === "demo-user" || !hasProcessingDocs) {
      return;
    }
    const timer = setInterval(() => {
      void refreshProcessingDocuments();
    }, 2000);
    return () => clearInterval(timer);
  }, [userId, hasProcessingDocs, refreshProcessingDocuments]);

  useMatrixRealtime(userId);

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-[#f8fafc] dark:bg-background">
      <a
        href="#ruang-paham-main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[#2563eb] focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-white focus:outline-none"
      >
        Lewati ke ruang belajar
      </a>
      <AppSidebar
        isCollapsed={isCollapsed}
        onToggle={() => setIsCollapsed((prev) => !prev)}
        documents={documents}
        activeDocId={activeDocId}
        onSelectDoc={(docId) => void selectDocument(docId)}
        onNewSession={startNewSession}
        onOpenRuangPaham={resumeSession}
        onDeleteDoc={(doc) => deleteDocument(userId, doc)}
        hasMoreDocuments={storeHasMoreDocs}
        loadingMoreDocs={loadingMoreDocs}
        onLoadMoreDocuments={() => void loadMoreDocuments(userId)}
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
        <ChatWorkspace
          userId={userId}
          resolvingInitialDoc={resolvingInitialDoc}
        />
      </div>
    </div>
  );
}
