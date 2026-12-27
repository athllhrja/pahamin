"use client";

import dynamic from "next/dynamic";
import { type DragEvent, useCallback, useState } from "react";
import { FileText } from "lucide-react";
import { ActiveDocumentBar } from "@/components/ruang-paham/active-document-bar";
import { ChatComposer } from "@/components/ruang-paham/chat-composer";
import { AiModeBadge, CloudAiConsentDialog } from "@/components/ruang-paham/cloud-ai-consent-dialog";
import { ComposerModeSwitch } from "@/components/ruang-paham/composer-mode-switch";
import { TaskPromptExamples } from "@/components/ruang-paham/task-prompt-examples";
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
      onSelectPrompt={(prompt) => void storeActions.sendMessage(userId, prompt)}
    />
  ) : null;

  const composer = <ChatComposer userId={userId} />;
  const modeSwitch = (
    <ComposerModeSwitch composerMode={composerMode} onSelectMode={(mode) => storeActions.setComposerMode(mode)} />
  );

  return (
    <main
      id="ruang-paham-main-content"
      onDragOver={handleDrag(true)}
      onDragLeave={handleDrag(false)}
      onDrop={handleDrop}
      className={cn(
        "relative flex flex-1 flex-col items-center px-4 sm:px-6",
        isConversationView ? "overflow-hidden py-3 sm:py-4" : "overflow-y-auto py-6"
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

      <div className="pointer-events-none absolute top-1/2 left-1/2 h-80 w-80 -translate-x-[75%] -translate-y-1/2 rounded-full bg-rose-200/30 blur-3xl dark:bg-pink-900/20" />
      <div className="pointer-events-none absolute top-1/2 left-1/2 h-80 w-80 -translate-x-[25%] -translate-y-1/2 rounded-full bg-amber-100/45 blur-3xl dark:bg-amber-900/20" />

      {!isConversationView ? (
        <div className="ui-enter z-10 flex w-full max-w-2xl flex-1 flex-col items-center justify-center gap-5 text-center">
          {!hasDrafts ? (
            <div className="space-y-2.5">
              <h1 className="text-3xl font-extrabold tracking-tight text-[#111827] sm:text-5xl dark:text-foreground">
                Sederhanakan <span className="text-[#2563eb]">Materimu</span>
              </h1>
              <p className="text-sm text-[#6b7280] sm:text-base dark:text-muted-foreground">
                Semua materi jadi lebih mudah dipahami di sini
              </p>
            </div>
          ) : (
            <h1 className="sr-only">Tinjauan draf tugas</h1>
          )}
          {composer}
          {modeSwitch}
          {!isTaskMode && !hasDrafts && <AiModeBadge aiMode={aiMode} />}
          {isTaskMode && hasDrafts ? (
            <TaskReviewCard userId={userId} />
          ) : isTaskMode && !hasInputText ? (
            <TaskPromptExamples onSelectExample={handleSelectExample} />
          ) : null}
        </div>
      ) : (
        <>
          <h1 className="sr-only">{activeDoc ? `Ruang Paham: ${activeDoc.title}` : "Ruang Paham"}</h1>
          {docBar && <div className="mb-2 flex w-full justify-center">{docBar}</div>}
          {messages.length === 0 && !loading && !loadingMessages && !resolvingInitialDoc ? (
            <div className="flex flex-1 items-center justify-center" />
          ) : (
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
          )}
          {hasDrafts && (
            <div className="mb-3 flex w-full justify-center">
              <TaskReviewCard userId={userId} />
            </div>
          )}
          <div className="z-10 flex w-full flex-col items-center gap-2.5">
            {composer}
            <div className="flex flex-wrap items-center justify-center gap-2">
              {modeSwitch}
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
