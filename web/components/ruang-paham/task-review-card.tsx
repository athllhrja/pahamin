"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus } from "lucide-react";
import { DiscardDraftDialog } from "@/components/ruang-paham/discard-draft-dialog";
import { TaskReviewItem } from "@/components/ruang-paham/task-review-item";
import { validateTaskTitle } from "@/lib/schemas/matrix";
import { useTaskDraftStore } from "@/lib/stores/task-draft-store";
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

  const draft = useTaskDraftStore();
  const isConfirming = draft.status === "confirming";

  useEffect(() => {
    if (draft.draftTasks.length > 0 && !draft.focusedDraftId) {
      headingRef.current?.focus();
    }
  }, [draft.draftTasks.length, draft.focusedDraftId]);

  useEffect(() => {
    const active = draft.status === "draft" || draft.status === "confirming";
    if (!active || draft.draftTasks.length === 0) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [draft.status, draft.draftTasks.length]);

  if (draft.draftTasks.length === 0) {
    return null;
  }

  const hasInvalidTitle = draft.draftTasks.some(
    (item) => !validateTaskTitle(item.title).ok
  );
  const issueTaskCount = Object.keys(draft.issues).length;

  const handleCancelClick = () => {
    if (isConfirming) {
      draft.cancelConfirming();
      return;
    }
    if (draft.draftTasks.length > 1) {
      setConfirmDiscardOpen(true);
      return;
    }
    draft.clearDrafts();
  };

  return (
    <>
      <section
        aria-label="Hasil pemilahan tugas"
        className={cn(
          "ui-pop z-10 flex w-full max-w-2xl flex-col gap-4 bg-white p-5 text-left sm:p-6",
          embedded
            ? "max-h-[78dvh]"
            : "rounded-[24px] border border-[#e5e7eb] shadow-[0_10px_30px_rgba(15,23,42,0.06)]"
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <h2
              ref={headingRef}
              tabIndex={-1}
              className="text-base font-bold text-[#111827] outline-none"
            >
              Hasil pemilahan
            </h2>
            <span className="rounded-full bg-[#eff6ff] px-2.5 py-0.5 text-xs font-semibold text-[#2563eb]">
              {draft.draftTasks.length} tugas
            </span>
            {draft.parseSource === "local" && (
              <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-700">
                Mode lokal
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCancelClick}
              className="cursor-pointer rounded-full border border-[#e5e7eb] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#4b5563] transition hover:bg-[#f3f4f6]"
            >
              {isConfirming ? "Hentikan" : "Batal"}
            </button>
            <button
              type="button"
              disabled={hasInvalidTitle || isConfirming}
              onClick={() =>
                void draft.confirmDraft(userId, () => {
                  if (onConfirmed) {
                    onConfirmed();
                    return;
                  }
                  router.push("/matrix");
                })
              }
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#2563eb] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isConfirming && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>
                {isConfirming
                  ? "Memeriksa..."
                  : `Simpan semua (${draft.draftTasks.length})`}
              </span>
            </button>
          </div>
        </div>

        {issueTaskCount > 0 && (
          <div
            role="alert"
            aria-live="polite"
            className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700"
          >
            Ada {issueTaskCount} tugas yang perlu diperbaiki
          </div>
        )}

        {hasInvalidTitle && (
          <p role="alert" className="text-xs font-medium text-red-600">
            Lengkapi judul semua tugas sebelum menyimpan ke Matriks.
          </p>
        )}

        <div className="flex max-h-[42vh] flex-col gap-2 overflow-y-auto pr-0.5">
          {draft.draftTasks.map((item) => (
            <TaskReviewItem
              key={item.clientId}
              item={item}
              autoFocus={draft.focusedDraftId === item.clientId}
              disabled={isConfirming}
              issues={draft.issues[item.clientId]}
              suggestion={draft.suggestions[item.clientId]}
              onFocused={draft.clearFocusedDraft}
              onChangeTitle={(title) =>
                draft.updateDraftTitle(item.clientId, title)
              }
              onChangeQuadrant={(quadrant) =>
                draft.updateDraftQuadrant(item.clientId, quadrant)
              }
              onChangeDeadline={(deadline) =>
                draft.updateDraftDeadline(item.clientId, deadline)
              }
              onApplySuggestion={() => draft.applySuggestion(item.clientId)}
              onRemove={() => draft.removeDraft(item.clientId)}
            />
          ))}
        </div>

        <button
          type="button"
          disabled={isConfirming}
          onClick={() => draft.addManualDraft()}
          className="inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-full border border-dashed border-[#cbd5e1] px-3.5 py-1.5 text-xs font-medium text-[#4b5563] transition hover:border-[#2563eb] hover:text-[#2563eb] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Tambah tugas</span>
        </button>
      </section>

      <DiscardDraftDialog
        open={confirmDiscardOpen}
        taskCount={draft.draftTasks.length}
        onOpenChange={setConfirmDiscardOpen}
        onConfirmDiscard={draft.clearDrafts}
      />
    </>
  );
}
