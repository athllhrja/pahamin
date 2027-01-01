"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus } from "lucide-react";
import { DiscardDraftDialog } from "@/components/ruang-paham/discard-draft-dialog";
import { TaskReviewItem } from "@/components/ruang-paham/task-review-item";
import { PastDeadlineConfirmDialog } from "@/components/tasks/past-deadline-confirm-dialog";
import { validateTaskTitle } from "@/lib/schemas/matrix";
import { useTaskDraftStore } from "@/lib/stores/task-draft-store";
import { isPastDeadlineDate } from "@/lib/tasks/classify-task";
import { cn } from "@/lib/utils";

interface TaskReviewCardProps {
  userId: string;
  onConfirmed?: () => void;
  embedded?: boolean;
}

export function TaskReviewCard({
  userId,
  onConfirmed,
  embedded = false,
}: TaskReviewCardProps) {
  const router = useRouter();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false);
  const [pastConfirmOpen, setPastConfirmOpen] = useState(false);

  const draftTasks = useTaskDraftStore((state) => state.draftTasks);
  const status = useTaskDraftStore((state) => state.status);
  const parseSource = useTaskDraftStore((state) => state.parseSource);
  const issues = useTaskDraftStore((state) => state.issues);
  const suggestions = useTaskDraftStore((state) => state.suggestions);
  const focusedDraftId = useTaskDraftStore((state) => state.focusedDraftId);
  const isConfirming = status === "confirming";

  useEffect(() => {
    if (draftTasks.length > 0 && !focusedDraftId) {
      headingRef.current?.focus();
    }
  }, [draftTasks.length, focusedDraftId]);

  useEffect(() => {
    const active = status === "draft" || status === "confirming";
    if (!active || draftTasks.length === 0) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [status, draftTasks.length]);

  if (draftTasks.length === 0) {
    return null;
  }

  const draftActions = useTaskDraftStore.getState();
  const hasInvalidTitle = draftTasks.some(
    (item) => !validateTaskTitle(item.title).ok
  );
  const issueTaskCount = Object.keys(issues).length;

  const handleCancelClick = () => {
    if (isConfirming) {
      draftActions.cancelConfirming();
      return;
    }
    if (draftTasks.length > 1) {
      setConfirmDiscardOpen(true);
      return;
    }
    draftActions.clearDrafts();
  };

  const pastDeadlineCount = draftTasks.filter((item) => isPastDeadlineDate(item.deadline)).length;

  const executeConfirm = (confirmPast: boolean) => {
    setPastConfirmOpen(false);
    void draftActions.confirmDraft(userId, () => {
      if (onConfirmed) {
        onConfirmed();
        return;
      }
      router.push("/matrix");
    }, confirmPast);
  };

  const handleSaveClick = () => {
    if (pastDeadlineCount > 0) {
      setPastConfirmOpen(true);
      return;
    }
    executeConfirm(false);
  };

  return (
    <>
      <section
        aria-label="Hasil pemilahan tugas"
        className={cn(
          "ui-pop z-10 flex w-full max-w-2xl flex-col gap-3.5 bg-white p-4 text-left sm:gap-4 sm:p-6 dark:bg-card",
          embedded
            ? "max-h-[78dvh]"
            : "rounded-[24px] border border-[#e5e7eb] shadow-[0_10px_30px_rgba(15,23,42,0.06)] dark:border-border"
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <h2
              ref={headingRef}
              tabIndex={-1}
              className="text-base font-bold text-[#111827] outline-none dark:text-foreground"
            >
              Hasil pemilahan
            </h2>
            <span className="rounded-full bg-[#eff6ff] px-2.5 py-0.5 text-xs font-semibold text-[#2563eb] tabular-nums dark:bg-accent dark:text-foreground">
              {draftTasks.length} tugas
            </span>
            {parseSource === "local" && (
              <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-700 dark:bg-amber-950/50 dark:text-amber-300">
                Mode lokal
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCancelClick}
              className="cursor-pointer rounded-full border border-[#e5e7eb] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#4b5563] transition hover:bg-[#f3f4f6] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none dark:border-border dark:bg-card dark:text-foreground dark:hover:bg-accent"
            >
              {isConfirming ? "Hentikan" : "Batal"}
            </button>
            <button
              type="button"
              disabled={hasInvalidTitle || isConfirming}
              onClick={handleSaveClick}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#2563eb] px-4 py-1.5 text-xs font-semibold text-white tabular-nums transition hover:bg-[#1d4ed8] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isConfirming && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>
                {isConfirming ? "Memeriksa…" : `Simpan semua (${draftTasks.length})`}
              </span>
            </button>
          </div>
        </div>

        {issueTaskCount > 0 && (
          <div
            role="alert"
            aria-live="polite"
            className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 dark:border-red-800/60 dark:bg-red-950/50 dark:text-red-300"
          >
            Ada {issueTaskCount} tugas yang perlu diperbaiki
          </div>
        )}

        {hasInvalidTitle && (
          <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
            Lengkapi judul semua tugas sebelum menyimpan ke Matriks.
          </p>
        )}

        <div className="matrix-scroll touch-pan-y flex max-h-[28dvh] flex-col gap-2 overflow-y-auto overscroll-contain pr-0.5 sm:max-h-[36dvh]">
          {draftTasks.map((item) => (
            <TaskReviewItem
              key={item.clientId}
              item={item}
              autoFocus={focusedDraftId === item.clientId}
              disabled={isConfirming}
              issues={issues[item.clientId]}
              suggestion={suggestions[item.clientId]}
              onFocused={draftActions.clearFocusedDraft}
              onChangeTitle={(title) => draftActions.updateDraftTitle(item.clientId, title)}
              onChangeQuadrant={(quadrant) => draftActions.updateDraftQuadrant(item.clientId, quadrant)}
              onChangeDeadline={(deadline) => draftActions.updateDraftDeadline(item.clientId, deadline)}
              onApplySuggestion={() => draftActions.applySuggestion(item.clientId)}
              onRemove={() => draftActions.removeDraft(item.clientId)}
            />
          ))}
        </div>

        <button
          type="button"
          disabled={isConfirming}
          onClick={() => draftActions.addManualDraft()}
          className="inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-full border border-dashed border-[#cbd5e1] px-3.5 py-1.5 text-xs font-medium text-[#4b5563] transition hover:border-[#2563eb] hover:text-[#2563eb] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 dark:border-border dark:text-muted-foreground dark:hover:border-ring dark:hover:text-primary"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Tambah tugas</span>
        </button>
      </section>

      <DiscardDraftDialog open={confirmDiscardOpen} taskCount={draftTasks.length} onOpenChange={setConfirmDiscardOpen} onConfirmDiscard={draftActions.clearDrafts} />
      <PastDeadlineConfirmDialog open={pastConfirmOpen} count={pastDeadlineCount} onOpenChange={setPastConfirmOpen} onConfirm={() => executeConfirm(true)} />
    </>
  );
}
