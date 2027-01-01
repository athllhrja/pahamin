"use client";

import { useEffect, useRef, useState } from "react";
import { AppHeader } from "@/components/layout/app-header";
import {
  AppSidebar,
  type SidebarDocumentItem,
} from "@/components/layout/app-sidebar";
import { ChatWorkspace } from "@/components/ruang-paham/chat-workspace";
import type { AiModeInfo } from "@/lib/ai/client";
import { useMatrixRealtime } from "@/lib/hooks/use-matrix-realtime";
import type { CourseItem, SemesterItem } from "@/lib/schemas/academic";
import type { MatrixTaskItem } from "@/lib/schemas/matrix";
import { useAcademicStore } from "@/lib/stores/academic-store";
import { useMatrixStore } from "@/lib/stores/matrix-store";
import {
  useRuangPahamStore,
  type ChatMessageItem,
  type ExplanationMode,
} from "@/lib/stores/ruang-paham-store";

interface RuangPahamViewProps {
  userId: string;
  userEmail: string;
  displayName: string;
  initialDocuments: SidebarDocumentItem[];
  initialMessages?: ChatMessageItem[];
  initialTasks?: MatrixTaskItem[];
  initialSemesters?: SemesterItem[];
  initialCourses?: CourseItem[];
  initialSelectedDocId?: string | null;
  initialSessionNew?: boolean;
  hasMoreDocuments?: boolean;
  initialChatStyle?: ExplanationMode;
  initialAiMode?: AiModeInfo;
  initialCloudConsentAt?: string | null;
}

export function RuangPahamView({
  userId,
  userEmail,
  displayName,
  initialDocuments,
  initialMessages,
  initialTasks = [],
  initialSemesters = [],
  initialCourses = [],
  initialSelectedDocId = null,
  initialSessionNew = false,
  hasMoreDocuments = false,
  initialChatStyle,
  initialAiMode,
  initialCloudConsentAt,
}: RuangPahamViewProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const hydratedTasksRef = useRef(false);
  const handledNewSessionRef = useRef(false);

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
  const hydrateAcademic = useAcademicStore((state) => state.hydrate);
  const selectedDeepLinkRef = useRef<string | null>(null);

  const hasProcessingDocs = documents.some((doc) => doc.status === "PROCESSING");
  const resolvingInitialDoc =
    !initialSessionNew &&
    sessionIntent === "auto" &&
    activeDocId === null &&
    initialDocuments.length > 0;

  useEffect(() => {
    if (initialSessionNew && !handledNewSessionRef.current) {
      handledNewSessionRef.current = true;
      startNewSession();
      if (typeof window !== "undefined") {
        window.history.replaceState(null, "", "/ruang-paham");
      }
    }
    void hydrate(initialDocuments, hasMoreDocuments, initialMessages, {
      chatStyle: initialChatStyle,
      aiMode: initialAiMode,
      cloudConsentAt: initialCloudConsentAt,
    });
  }, [
    hydrate,
    startNewSession,
    initialSessionNew,
    initialDocuments,
    hasMoreDocuments,
    initialMessages,
    initialChatStyle,
    initialAiMode,
    initialCloudConsentAt,
  ]);

  useEffect(() => {
    if (initialSelectedDocId && selectedDeepLinkRef.current !== initialSelectedDocId) {
      selectedDeepLinkRef.current = initialSelectedDocId;
      void selectDocument(initialSelectedDocId);
    }
  }, [initialSelectedDocId, selectDocument]);

  useEffect(() => {
    if (hydratedTasksRef.current) {
      return;
    }
    hydratedTasksRef.current = true;
    hydrateTasks(initialTasks);
    hydrateAcademic(initialSemesters, initialCourses);
  }, [hydrateTasks, initialTasks, hydrateAcademic, initialSemesters, initialCourses]);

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
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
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
