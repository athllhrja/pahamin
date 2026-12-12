"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { FileText } from "lucide-react";
import { ActiveDocumentBar } from "@/components/ruang-paham/active-document-bar";
import { ChatComposer } from "@/components/ruang-paham/chat-composer";
import { ComposerModeSwitch } from "@/components/ruang-paham/composer-mode-switch";
import { TaskPromptExamples } from "@/components/ruang-paham/task-prompt-examples";
import { TaskReviewCard } from "@/components/ruang-paham/task-review-card";
import { Skeleton } from "@/components/ui/skeleton";
import { useRuangPahamStore } from "@/lib/stores/ruang-paham-store";
import { useTaskDraftStore } from "@/lib/stores/task-draft-store";

const ChatMessageList = dynamic(
  () =>
    import("@/components/ruang-paham/chat-message-list").then(
      (mod) => mod.ChatMessageList
    ),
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
}

export function ChatWorkspace({ userId }: ChatWorkspaceProps) {
  const [dragActive, setDragActive] = useState(false);

  const documents = useRuangPahamStore((state) => state.documents);
  const activeDocId = useRuangPahamStore((state) => state.activeDocId);
  const messages = useRuangPahamStore((state) => state.messages);
  const inputText = useRuangPahamStore((state) => state.inputText);
  const selectedFile = useRuangPahamStore((state) => state.selectedFile);
  const composerMode = useRuangPahamStore((state) => state.composerMode);
  const loading = useRuangPahamStore((state) => state.loading);
  const uploadingFile = useRuangPahamStore((state) => state.uploadingFile);
  const loadingMessages = useRuangPahamStore((state) => state.loadingMessages);
  const hasOlderMessages = useRuangPahamStore((state) => state.hasOlderMessages);
  const loadingOlderMessages = useRuangPahamStore(
    (state) => state.loadingOlderMessages
  );
  const isRecording = useRuangPahamStore((state) => state.isRecording);
  const setInputText = useRuangPahamStore((state) => state.setInputText);
  const selectFile = useRuangPahamStore((state) => state.selectFile);
  const setComposerMode = useRuangPahamStore((state) => state.setComposerMode);
  const setIsRecording = useRuangPahamStore((state) => state.setIsRecording);
  const sendMessage = useRuangPahamStore((state) => state.sendMessage);
  const loadOlderMessages = useRuangPahamStore(
    (state) => state.loadOlderMessages
  );
  const regenerateLastResponse = useRuangPahamStore(
    (state) => state.regenerateLastResponse
  );
  const cancelRequest = useRuangPahamStore((state) => state.cancelRequest);

  const draftTasks = useTaskDraftStore((state) => state.draftTasks);
  const isParsing = useTaskDraftStore((state) => state.status === "parsing");
  const parseTextToDrafts = useTaskDraftStore(
    (state) => state.parseTextToDrafts
  );
  const cancelParsing = useTaskDraftStore((state) => state.cancelParsing);

  const activeDoc = documents.find((doc) => doc.id === activeDocId) ?? null;
  const isTaskMode = composerMode === "task";
  const hasDrafts = draftTasks.length > 0;
  const isChatMode = messages.length > 0 || loadingMessages;

  const handleSubmit = () => {
    if (isTaskMode) {
      void parseTextToDrafts(inputText);
      return;
    }
    void sendMessage(userId);
  };

  const composer = (
    <ChatComposer
      composerMode={composerMode}
      inputText={inputText}
      selectedFile={selectedFile}
      loading={isTaskMode ? isParsing : loading}
      uploadingFile={uploadingFile}
      isRecording={isRecording}
      onChangeText={setInputText}
      onSelectFile={selectFile}
      onSetRecording={setIsRecording}
      onSubmit={handleSubmit}
      onCancel={isTaskMode ? cancelParsing : cancelRequest}
    />
  );

  const modeSwitch = (
    <ComposerModeSwitch
      composerMode={composerMode}
      onSelectMode={setComposerMode}
    />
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
        if (file) {
          selectFile(file);
        }
      }}
      className="relative flex flex-1 flex-col items-center overflow-y-auto px-4 py-6 sm:px-6"
    >
      {!isTaskMode && dragActive && (
        <div className="absolute inset-4 z-30 flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-[#2563eb] bg-[#eff6ff]/90 backdrop-blur-xs">
          <FileText className="h-12 w-12 text-[#2563eb]" />
          <p className="mt-3 text-center text-base font-semibold text-[#1e40af]">
            Lepaskan file PDF di sini untuk diunggah (maks. 5 MB)
          </p>
        </div>
      )}

      <div className="pointer-events-none absolute top-1/2 left-1/2 h-80 w-80 -translate-x-[75%] -translate-y-1/2 rounded-full bg-rose-200/30 blur-3xl" />
      <div className="pointer-events-none absolute top-1/2 left-1/2 h-80 w-80 -translate-x-[25%] -translate-y-1/2 rounded-full bg-amber-100/45 blur-3xl" />

      {!isChatMode ? (
        <div className="z-10 flex w-full max-w-2xl flex-1 flex-col items-center justify-center gap-5 text-center">
          {!hasDrafts && (
            <div className="space-y-2.5">
              <h1 className="text-3xl font-extrabold tracking-tight text-[#111827] sm:text-5xl">
                Sederhanakan <span className="text-[#2563eb]">Materimu</span>
              </h1>
              <p className="text-sm text-[#6b7280] sm:text-base">
                Semua materi jadi lebih mudah dipahami di sini
              </p>
            </div>
          )}
          {composer}
          {modeSwitch}
          {isTaskMode && hasDrafts ? (
            <TaskReviewCard userId={userId} />
          ) : isTaskMode && !inputText.trim() ? (
            <TaskPromptExamples onSelectExample={setInputText} />
          ) : (
            <ActiveDocumentBar
              document={activeDoc}
              showQuickPrompts={!isTaskMode}
              disabled={loading}
              onSelectPrompt={(prompt) => void sendMessage(userId, prompt)}
            />
          )}
        </div>
      ) : (
        <>
          <div className="mb-2 flex w-full justify-center">
            <ActiveDocumentBar
              document={activeDoc}
              showQuickPrompts={false}
              disabled={loading}
              onSelectPrompt={(prompt) => void sendMessage(userId, prompt)}
            />
          </div>
          <ChatMessageList
            messages={messages}
            loading={loading || loadingMessages}
            hasOlderMessages={hasOlderMessages}
            loadingOlderMessages={loadingOlderMessages}
            onLoadOlder={() => void loadOlderMessages()}
            onRegenerate={() => void regenerateLastResponse(userId)}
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
