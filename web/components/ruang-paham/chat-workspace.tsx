"use client";

import dynamic from "next/dynamic";
import { type DragEvent, useCallback, useState } from "react";
import { FileText } from "lucide-react";
import { ActiveDocumentBar } from "@/components/ruang-paham/active-document-bar";
import { ChatComposer } from "@/components/ruang-paham/chat-composer";
import { ChatEmptyView } from "@/components/ruang-paham/chat-empty-view";
import { AiModeBadge, CloudAiConsentDialog } from "@/components/ruang-paham/cloud-ai-consent-dialog";
import { ComposerModeSwitch } from "@/components/ruang-paham/composer-mode-switch";
import { TaskReviewCard } from "@/components/ruang-paham/task-review-card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAcademicStore } from "@/lib/stores/academic-store";
import { getChatLoadingLabel, useRuangPahamStore } from "@/lib/stores/ruang-paham-store";
import { useTaskDraftStore } from "@/lib/stores/task-draft-store";
import { cn } from "@/lib/utils";

const ChatMessageList = dynamic(
  () => import("@/components/ruang-paham/chat-message-list").then((m) => m.ChatMessageList),
  {
    loading: () => (
      <div className="z-10 mb-4 flex w-full max-w-3xl flex-1 flex-col gap-4 px-2 py-4">
        <Skeleton className="ml-auto h-12 w-2/3 rounded-2xl" />
        <Skeleton className="h-24 w-full rounded-xl" />
      </div>
    ),
  }
);

interface ChatWorkspaceProps {
  userId: string;
  resolvingInitialDoc?: boolean;
}

const DEFAULT_AI_MODE = { provider: "ollama" as const, model: "qwen2.5:3b" };

export function ChatWorkspace({ userId, resolvingInitialDoc = false }: ChatWorkspaceProps) {
  const [dragActive, setDragActive] = useState(false);

  const activeDoc = useRuangPahamStore((s) => s.documents.find((d) => d.id === s.activeDocId) ?? null);
  const composerMode = useRuangPahamStore((s) => s.composerMode);
  const hasInputText = useRuangPahamStore((s) => Boolean(s.inputText.trim()));
  const messages = useRuangPahamStore((s) => s.messages);
  const loading = useRuangPahamStore((s) => s.loading);
  const uploadingFile = useRuangPahamStore((s) => s.uploadingFile);
  const loadingMessages = useRuangPahamStore((s) => s.loadingMessages);
  const summarizing = useRuangPahamStore((s) => s.summarizing);
  const extractingTasks = useRuangPahamStore((s) => s.extractingTasks) ?? false;
  const reuploading = useRuangPahamStore((s) => s.reuploading) ?? false;
  const aiMode = useRuangPahamStore((s) => s.aiMode) ?? DEFAULT_AI_MODE;
  const cloudConsentOpen = useRuangPahamStore((s) => s.cloudConsentOpen) ?? false;
  const summaryOpen = useRuangPahamStore((s) => s.summaryOpen);
  const documentCardOpen = useRuangPahamStore((s) => s.documentCardOpen ?? true);
  const hasOlderMessages = useRuangPahamStore((s) => s.hasOlderMessages);
  const loadingOlderMessages = useRuangPahamStore((s) => s.loadingOlderMessages);
  const courses = useAcademicStore((s) => s.courses);
  const hasDrafts = useTaskDraftStore((s) => s.draftTasks.length > 0);

  const isTaskMode = composerMode === "task";
  const isConversationView =
    messages.length > 0 || loadingMessages || resolvingInitialDoc || (!isTaskMode && (activeDoc !== null || loading));

  const loadingLabel = getChatLoadingLabel(uploadingFile, activeDoc?.status);
  const storeActions = useRuangPahamStore.getState();

  const handleLoadOlder = useCallback(() => void useRuangPahamStore.getState().loadOlderMessages(), []);
  const handleRegenerate = useCallback(() => void useRuangPahamStore.getState().regenerateLastResponse(userId), [userId]);
  const handleSelectExample = useCallback((prompt: string) => useRuangPahamStore.getState().setInputText(prompt), []);

  const handleDrag = (active: boolean) => (event: DragEvent<HTMLElement>) => {
    if (isTaskMode) return;
    event.preventDefault();
    setDragActive(active);
  };

  const handleDrop = (event: DragEvent<HTMLElement>) => {
    if (isTaskMode) return;
    event.preventDefault();
    setDragActive(false);
    const file = event.dataTransfer.files?.[0];
    if (file) storeActions.selectFile(file);
  };

  const docBar = !isTaskMode ? (
    <ActiveDocumentBar
      document={activeDoc}
      showQuickPrompts={messages.length === 0 && !loading}
      disabled={loading}
      summarizing={summarizing}
      reuploading={reuploading}
      extractingTasks={extractingTasks}
      summaryOpen={summaryOpen}
      cardOpen={documentCardOpen}
      compactMode={messages.length > 0 || loading}
      courses={courses}
      onRetryProcess={() => activeDoc && void storeActions.retryProcessDocument(activeDoc.id)}
      onReuploadPdf={(file) => activeDoc && void storeActions.reuploadFailedDocument(userId, activeDoc.id, file)}
      onUpdateVersion={(file) => activeDoc && void storeActions.updateDocumentVersion?.(userId, activeDoc.id, file)}
      onReindexDocument={() => activeDoc && void storeActions.reindexDocument(activeDoc.id)}
      onSummarize={(regenerate) => activeDoc && void storeActions.summarizeDocument(activeDoc.id, regenerate)}
      onExtractTasks={() => activeDoc && void storeActions.extractDocumentTasks?.(activeDoc.id)}
      onUpdateMeta={(patch) => activeDoc && void storeActions.updateDocumentMetadata?.(activeDoc.id, patch)}
      onToggleArchive={(archive) => activeDoc && void storeActions.toggleArchiveDocument?.(activeDoc.id, archive)}
      onToggleSummary={storeActions.toggleSummaryOpen}
      onToggleCard={() => storeActions.toggleDocumentCardOpen?.()}
      onSelectPrompt={(prompt) => void storeActions.sendMessage(userId, prompt)}
    />
  ) : null;

  return (
    <main
      id="ruang-paham-main-content"
      onDragOver={handleDrag(true)}
      onDragLeave={handleDrag(false)}
      onDrop={handleDrop}
      className={cn(
        "relative flex min-h-0 w-full flex-1 flex-col items-center px-3 sm:px-6",
        isConversationView
          ? "overflow-hidden py-2 md:py-4"
          : "matrix-scroll touch-pan-y overflow-x-hidden overflow-y-auto overscroll-contain py-6"
      )}
    >
      {!isTaskMode && dragActive && (
        <div className="ui-pop absolute inset-4 z-30 flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-[#2563eb] bg-[#eff6ff]/90 backdrop-blur-xs dark:bg-card/90">
          <FileText className="h-12 w-12 text-[#2563eb]" />
          <p className="mt-3 text-center text-base font-semibold text-[#1e40af] dark:text-foreground">
            Lepaskan file PDF di sini untuk diunggah (maks. 5 MB)
          </p>
        </div>
      )}

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 h-80 w-80 -translate-x-[75%] -translate-y-1/2 rounded-full bg-rose-200/30 blur-3xl dark:bg-pink-900/20" />
        <div className="absolute top-1/2 left-1/2 h-80 w-80 -translate-x-[25%] -translate-y-1/2 rounded-full bg-amber-100/45 blur-3xl dark:bg-amber-900/20" />
      </div>

      {!isConversationView ? (
        <ChatEmptyView
          userId={userId}
          composerMode={composerMode}
          aiMode={aiMode}
          isTaskMode={isTaskMode}
          hasDrafts={hasDrafts}
          hasInputText={hasInputText}
          onSelectMode={(mode) => storeActions.setComposerMode(mode)}
          onSelectExample={handleSelectExample}
        />
      ) : (
        <>
          <h1 className="sr-only">{activeDoc ? `Ruang Paham: ${activeDoc.title}` : "Ruang Paham"}</h1>
          {messages.length === 0 && !loading && !loadingMessages && !resolvingInitialDoc ? (
            <div className="matrix-scroll touch-pan-y z-10 mb-2 flex min-h-0 w-full flex-1 flex-col items-center gap-3 overflow-y-auto overscroll-contain py-1">
              {docBar}
              {hasDrafts && <TaskReviewCard userId={userId} />}
            </div>
          ) : (
            <>
              {docBar && (
                <div
                  className={cn(
                    "matrix-scroll touch-pan-y mb-2 flex w-full shrink-0 justify-center overflow-y-auto overscroll-contain",
                    hasDrafts ? "max-h-[24dvh] md:max-h-[28dvh]" : "max-h-[28dvh] md:max-h-[34dvh]"
                  )}
                >
                  {docBar}
                </div>
              )}
              <ChatMessageList
                messages={messages}
                activeDocVersion={activeDoc?.versi ?? 1}
                loading={loading || loadingMessages || resolvingInitialDoc}
                loadingLabel={loadingLabel}
                hasOlderMessages={hasOlderMessages}
                loadingOlderMessages={loadingOlderMessages}
                onLoadOlder={handleLoadOlder}
                onRegenerate={handleRegenerate}
              />
              {hasDrafts && (
                <div className="mb-2 flex w-full shrink-0 justify-center">
                  <TaskReviewCard userId={userId} />
                </div>
              )}
            </>
          )}
          <div className="z-10 flex w-full shrink-0 flex-col items-center gap-2.5 pb-[max(0.25rem,env(safe-area-inset-bottom))]">
            <ChatComposer userId={userId} />
            <div className="flex flex-wrap items-center justify-center gap-2">
              <ComposerModeSwitch
                composerMode={composerMode}
                onSelectMode={(mode) => storeActions.setComposerMode(mode)}
              />
              {!isTaskMode && <AiModeBadge aiMode={aiMode} />}
            </div>
          </div>
        </>
      )}
      <CloudAiConsentDialog
        open={cloudConsentOpen}
        modelName={aiMode.model}
        onCancel={() => storeActions.cancelCloudConsent?.()}
        onConfirm={() => void storeActions.acceptCloudConsent?.(userId)}
      />
    </main>
  );
}
