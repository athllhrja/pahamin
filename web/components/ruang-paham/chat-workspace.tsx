"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { FileText } from "lucide-react";
import { toast } from "sonner";
import { ActiveDocumentBar } from "@/components/ruang-paham/active-document-bar";
import { ChatComposer } from "@/components/ruang-paham/chat-composer";
import { ComposerModeSwitch } from "@/components/ruang-paham/composer-mode-switch";
import { TaskPromptExamples } from "@/components/ruang-paham/task-prompt-examples";
import { TaskReviewCard } from "@/components/ruang-paham/task-review-card";
import { Skeleton } from "@/components/ui/skeleton";
import { useRuangPahamStore } from "@/lib/stores/ruang-paham-store";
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

export function ChatWorkspace({
  userId,
  resolvingInitialDoc = false,
}: ChatWorkspaceProps) {
  const [dragActive, setDragActive] = useState(false);

  const chat = useRuangPahamStore();
  const draftTasks = useTaskDraftStore((state) => state.draftTasks);
  const isParsing = useTaskDraftStore((state) => state.status === "parsing");
  const parseTextToDrafts = useTaskDraftStore((state) => state.parseTextToDrafts);
  const cancelParsing = useTaskDraftStore((state) => state.cancelParsing);

  const activeDoc = chat.documents.find((doc) => doc.id === chat.activeDocId) ?? null;
  const isTaskMode = chat.composerMode === "task";
  const hasDrafts = draftTasks.length > 0;
  const isChatMode =
    chat.messages.length > 0 || chat.loadingMessages || resolvingInitialDoc;

  const handleSubmit = () => {
    if (isTaskMode) {
      void parseTextToDrafts(chat.inputText);
      return;
    }
    void chat.sendMessage(userId);
  };

  const docBar = (
    <ActiveDocumentBar
      document={activeDoc}
      activeStyle={chat.activeStyle}
      showQuickPrompts={!isTaskMode && !isChatMode}
      disabled={chat.loading}
      summarizing={chat.summarizing}
      summaryOpen={chat.summaryOpen}
      compactMode={isChatMode}
      onSelectStyle={(style) => {
        if (style !== chat.activeStyle) {
          chat.setActiveStyle(style);
        }
        toast.success("Gaya penjelasan disimpan");
      }}
      onRetryProcess={() => activeDoc && void chat.retryProcessDocument(activeDoc.id)}
      onSummarize={(regenerate) =>
        activeDoc && void chat.summarizeDocument(activeDoc.id, regenerate)
      }
      onToggleSummary={chat.toggleSummaryOpen}
      onSelectPrompt={(prompt) => void chat.sendMessage(userId, prompt)}
    />
  );

  const composer = (
    <ChatComposer
      composerMode={chat.composerMode}
      inputText={chat.inputText}
      selectedFile={chat.selectedFile}
      loading={isTaskMode ? isParsing : chat.loading}
      uploadingFile={chat.uploadingFile}
      isRecording={chat.isRecording}
      onChangeText={chat.setInputText}
      onSelectFile={chat.selectFile}
      onSetRecording={chat.setIsRecording}
      onSubmit={handleSubmit}
      onCancel={isTaskMode ? cancelParsing : chat.cancelRequest}
    />
  );

  const modeSwitch = (
    <ComposerModeSwitch composerMode={chat.composerMode} onSelectMode={chat.setComposerMode} />
  );

  return (
    <div
      onDragOver={(event) => {
        if (isTaskMode) return;
        event.preventDefault();
        setDragActive(true);
      }}
      onDragLeave={(event) => {
        if (isTaskMode) return;
        event.preventDefault();
        setDragActive(false);
      }}
      onDrop={(event) => {
        if (isTaskMode) return;
        event.preventDefault();
        setDragActive(false);
        const file = event.dataTransfer.files?.[0];
        if (file) chat.selectFile(file);
      }}
      className={cn(
        "relative flex flex-1 flex-col items-center px-4 sm:px-6",
        isChatMode ? "overflow-hidden py-3 sm:py-4" : "overflow-y-auto py-6"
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

      {!isChatMode ? (
        <div className="ui-enter z-10 flex w-full max-w-2xl flex-1 flex-col items-center justify-center gap-5 text-center">
          {!hasDrafts && (
            <div className="space-y-2.5">
              <h1 className="text-3xl font-extrabold tracking-tight text-[#111827] sm:text-5xl dark:text-foreground">
                Sederhanakan <span className="text-[#2563eb]">Materimu</span>
              </h1>
              <p className="text-sm text-[#6b7280] sm:text-base dark:text-muted-foreground">
                Semua materi jadi lebih mudah dipahami di sini
              </p>
            </div>
          )}
          {composer}
          {modeSwitch}
          {isTaskMode && hasDrafts ? (
            <TaskReviewCard userId={userId} />
          ) : isTaskMode && !chat.inputText.trim() ? (
            <TaskPromptExamples onSelectExample={chat.setInputText} />
          ) : (
            docBar
          )}
        </div>
      ) : (
        <>
          <div className="mb-2 flex w-full justify-center">{docBar}</div>
          <ChatMessageList
            messages={chat.messages}
            loading={chat.loading || chat.loadingMessages || resolvingInitialDoc}
            hasOlderMessages={chat.hasOlderMessages}
            loadingOlderMessages={chat.loadingOlderMessages}
            onLoadOlder={() => void chat.loadOlderMessages()}
            onRegenerate={() => void chat.regenerateLastResponse(userId)}
          />
          {isTaskMode && hasDrafts && (
            <div className="mb-3 flex w-full justify-center">
              <TaskReviewCard userId={userId} />
            </div>
          )}
          <div className="z-10 flex w-full flex-col items-center gap-3">
            {composer}
            {modeSwitch}
          </div>
        </>
      )}
    </div>
  );
}
