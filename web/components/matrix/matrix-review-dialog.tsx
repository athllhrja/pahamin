"use client";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { TaskReviewCard } from "@/components/ruang-paham/task-review-card";
import { useTaskDraftStore } from "@/lib/stores/task-draft-store";

interface MatrixReviewDialogProps {
  userId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function MatrixReviewDialog({
  userId,
  open,
  onOpenChange,
}: MatrixReviewDialogProps) {
  const draftCount = useTaskDraftStore((state) => state.draftTasks.length);
  const status = useTaskDraftStore((state) => state.status);
  const isOpen = open && draftCount > 0;

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && status === "confirming") {
          return;
        }
        onOpenChange(nextOpen);
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="max-h-[80dvh] w-full overflow-hidden p-0 sm:max-w-2xl"
      >
        <DialogTitle className="sr-only">Hasil pemilahan tugas</DialogTitle>
        <TaskReviewCard
          userId={userId}
          embedded
          onConfirmed={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
