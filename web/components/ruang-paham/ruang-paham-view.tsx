"use client";

import { useState } from "react";
import { AppHeader } from "@/components/layout/app-header";
import {
  AppSidebar,
  type SidebarDocumentItem,
} from "@/components/layout/app-sidebar";
import type { ChatMessageItem } from "@/components/ruang-paham/chat-message-list";
import { ChatWorkspace } from "@/components/ruang-paham/chat-workspace";
import { DocumentStatusBanner } from "@/components/ruang-paham/document-status-banner";
import { useRuangPaham } from "@/lib/ai/use-ruang-paham";

interface RuangPahamViewProps {
  userId: string;
  userEmail: string;
  displayName: string;
  initialDocuments: SidebarDocumentItem[];
  initialMessages: ChatMessageItem[];
}

export function RuangPahamView({
  userId,
  userEmail,
  displayName,
  initialDocuments,
  initialMessages,
}: RuangPahamViewProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const {
    documents,
    activeDocId,
    activeDoc,
    messages,
    loading,
    summarizing,
    activeStyle,
    setActiveStyle,
    handleSelectDoc,
    handleDeleteDoc,
    handleProcessDoc,
    handleSummarize,
    handleSend,
    resetSession,
  } = useRuangPaham({ userId, initialDocuments, initialMessages });

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#f8fafc] dark:bg-background">
      <AppSidebar
        isCollapsed={isCollapsed}
        onToggle={() => setIsCollapsed((prev) => !prev)}
        documents={documents}
        activeDocId={activeDocId}
        onSelectDoc={(docId) => void handleSelectDoc(docId)}
        onNewSession={resetSession}
        onDeleteDoc={(docId) => void handleDeleteDoc(docId)}
      />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <AppHeader userEmail={userEmail} displayName={displayName} />
        <ChatWorkspace
          messages={messages}
          loading={loading}
          activeStyle={activeStyle}
          activeDocStatus={activeDoc?.status ?? null}
          statusBanner={
            activeDoc ? (
              <DocumentStatusBanner
                title={activeDoc.title}
                status={activeDoc.status}
                pageCount={activeDoc.pageCount}
                errorCode={activeDoc.errorCode}
                summary={activeDoc.summary}
                summarizing={summarizing}
                onRetryProcess={() => void handleProcessDoc(activeDoc.id)}
                onSummarize={(regenerate) => void handleSummarize(regenerate)}
              />
            ) : null
          }
          onChangeStyle={setActiveStyle}
          onSend={handleSend}
        />
      </div>
    </div>
  );
}
