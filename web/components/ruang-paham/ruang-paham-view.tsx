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
import { useRuangPahamStore } from "@/lib/stores/ruang-paham-store";

interface RuangPahamViewProps {
  userId: string;
  userEmail: string;
  displayName: string;
  initialDocuments: SidebarDocumentItem[];
  initialTasks?: MatrixTaskItem[];
  hasMoreDocuments?: boolean;
}

export function RuangPahamView({
  userId,
  userEmail,
  displayName,
  initialDocuments,
  initialTasks = [],
  hasMoreDocuments = false,
}: RuangPahamViewProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const hydratedTasksRef = useRef(false);

  const documents = useRuangPahamStore((state) => state.documents);
  const activeDocId = useRuangPahamStore((state) => state.activeDocId);
  const storeHasMoreDocs = useRuangPahamStore(
    (state) => state.hasMoreDocuments
  );
  const loadingMoreDocs = useRuangPahamStore((state) => state.loadingMoreDocs);
  const hydrate = useRuangPahamStore((state) => state.hydrate);
  const loadMoreDocuments = useRuangPahamStore(
    (state) => state.loadMoreDocuments
  );
  const selectDocument = useRuangPahamStore((state) => state.selectDocument);
  const startNewSession = useRuangPahamStore((state) => state.startNewSession);
  const deleteDocument = useRuangPahamStore((state) => state.deleteDocument);
  const hydrateTasks = useMatrixStore((state) => state.hydrate);

  useEffect(() => {
    void hydrate(initialDocuments, hasMoreDocuments);
  }, [hydrate, initialDocuments, hasMoreDocuments]);

  useEffect(() => {
    if (hydratedTasksRef.current) {
      return;
    }
    hydratedTasksRef.current = true;
    hydrateTasks(initialTasks);
  }, [hydrateTasks, initialTasks]);

  useMatrixRealtime(userId);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#f8fafc]">
      <AppSidebar
        isCollapsed={isCollapsed}
        onToggle={() => setIsCollapsed((prev) => !prev)}
        documents={documents}
        activeDocId={activeDocId}
        onSelectDoc={(docId) => void selectDocument(docId)}
        onNewSession={startNewSession}
        onDeleteDoc={(doc) => deleteDocument(userId, doc)}
        hasMoreDocuments={storeHasMoreDocs}
        loadingMoreDocs={loadingMoreDocs}
        onLoadMoreDocuments={() => void loadMoreDocuments(userId)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <div className="flex flex-1 flex-col overflow-hidden">
        <AppHeader
          userEmail={userEmail}
          displayName={displayName}
          showBrand={isCollapsed}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />
        <ChatWorkspace userId={userId} />
      </div>
    </div>
  );
}
