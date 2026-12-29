import { create } from "zustand";
import { toast } from "sonner";
import {
  validateTaskTitle,
  type QuadrantKey,
} from "@/lib/schemas/matrix";
import { useMatrixStore } from "@/lib/stores/matrix-store";
import { useRuangPahamStore } from "@/lib/stores/ruang-paham-store";
import {
  validateConfirmTasksRequest,
  type ConfirmTaskSuggestion,
} from "@/lib/tasks/confirm-tasks";
import {
  naturalTaskInputSchema,
  parseTasksFromText,
} from "@/lib/tasks/parse-tasks";

export type DraftFlowStatus = "idle" | "parsing" | "draft" | "confirming";

export interface DraftTaskItem {
  clientId: string;
  title: string;
  quadrant: QuadrantKey;
  deadline: string | null;
  reason?: string;
  kind?: "task" | "exam";
  sourcePage?: number;
}

const QUADRANT_ORDER: Record<QuadrantKey, number> = {
  DO: 0,
  DECIDE: 1,
  DELEGATE: 2,
  DELETE: 3,
};

let activeConfirmRun = false;
let confirmRunCounter = 0;
let currentConfirmRunId = 0;

interface TaskDraftState {
  status: DraftFlowStatus;
  draftTasks: DraftTaskItem[];
  idempotencyKey: string | null;
  issues: Record<string, string[]>;
  suggestions: Record<string, ConfirmTaskSuggestion>;
  parseSource: "ai" | "local" | "pdf" | null;
  sourceDocId: string | null;
  sourceMatkulId: string | null;
  focusedDraftId: string | null;
  abortController: AbortController | null;
  parseTextToDrafts: (text: string) => Promise<boolean>;
  setExtractedDrafts: (
    items: DraftTaskItem[],
    meta?: { docId?: string | null; matkulId?: string | null }
  ) => void;
  cancelParsing: () => void;
  cancelConfirming: () => void;
  updateDraftTitle: (clientId: string, title: string) => void;
  updateDraftQuadrant: (clientId: string, quadrant: QuadrantKey) => void;
  updateDraftDeadline: (clientId: string, deadline: string | null) => void;
  applySuggestion: (clientId: string) => void;
  removeDraft: (clientId: string) => void;
  addManualDraft: () => string;
  clearFocusedDraft: () => void;
  clearDrafts: () => void;
  confirmDraft: (
    userId: string,
    onNavigateMatrix: () => void,
    confirmPastDeadline?: boolean
  ) => Promise<boolean>;
}

export function sortDraftTasks(items: DraftTaskItem[]): DraftTaskItem[] {
  return [...items].sort(
    (a, b) => QUADRANT_ORDER[a.quadrant] - QUADRANT_ORDER[b.quadrant]
  );
}

function omitKey<T>(
  record: Record<string, T>,
  key: string
): Record<string, T> {
  if (!(key in record)) {
    return record;
  }
  const next = { ...record };
  delete next[key];
  return next;
}

export const useTaskDraftStore = create<TaskDraftState>((set, get) => ({
  status: "idle",
  draftTasks: [],
  idempotencyKey: null,
  issues: {},
  suggestions: {},
  parseSource: null,
  sourceDocId: null,
  sourceMatkulId: null,
  focusedDraftId: null,
  abortController: null,

  setExtractedDrafts: (items, meta) =>
    set({
      status: items.length > 0 ? "draft" : "idle",
      draftTasks: sortDraftTasks(items),
      idempotencyKey: crypto.randomUUID(),
      issues: {},
      suggestions: {},
      parseSource: "pdf",
      sourceDocId: meta?.docId ?? null,
      sourceMatkulId: meta?.matkulId ?? null,
      focusedDraftId: items[0]?.clientId ?? null,
    }),

  parseTextToDrafts: async (text) => {
    const currentStatus = get().status;
    if (currentStatus === "parsing" || currentStatus === "confirming") {
      return false;
    }

    const validated = naturalTaskInputSchema.safeParse(text);
    if (!validated.success) {
      toast.error(
        validated.error.issues[0]?.message ?? "Teks tugas tidak valid."
      );
      return false;
    }

    const controller = new AbortController();
    set({ status: "parsing", abortController: controller });

    try {
      const result = await parseTasksFromText(
        validated.data,
        controller.signal
      );

      if (controller.signal.aborted) {
        return false;
      }

      const drafts: DraftTaskItem[] = result.tasks.map((item) => ({
        clientId: crypto.randomUUID(),
        title: item.title,
        quadrant: item.quadrant,
        deadline: item.deadline,
        reason: item.reason,
      }));

      set({
        status: "draft",
        draftTasks: sortDraftTasks(drafts),
        idempotencyKey: crypto.randomUUID(),
        issues: {},
        suggestions: {},
        parseSource: result.source,
        abortController: null,
        focusedDraftId: null,
      });
      return true;
    } catch (error: unknown) {
      if (controller.signal.aborted) {
        return false;
      }
      console.error("Gagal menyusun tugas:", error);
      toast.error("Gagal menyusun tugas, coba lagi");
      set((state) => ({
        status: state.draftTasks.length > 0 ? "draft" : "idle",
        abortController: null,
      }));
      return false;
    }
  },

  cancelParsing: () => {
    const controller = get().abortController;
    controller?.abort();
    set((state) => ({
      status: state.draftTasks.length > 0 ? "draft" : "idle",
      abortController: null,
    }));
    toast.info("Penyusunan tugas dibatalkan.");
  },

  cancelConfirming: () => {
    const controller = get().abortController;
    if (!activeConfirmRun) {
      controller?.abort();
      set({
        status: get().draftTasks.length > 0 ? "draft" : "idle",
        abortController: null,
      });
      toast.info("Konfirmasi tugas dihentikan.");
      return;
    }
    if (!controller || controller.signal.aborted) {
      return;
    }
    controller.abort();
    toast.info("Konfirmasi tugas dihentikan.");
  },

  updateDraftTitle: (clientId, title) =>
    set((state) => ({
      draftTasks: state.draftTasks.map((item) =>
        item.clientId === clientId ? { ...item, title } : item
      ),
      issues: omitKey(state.issues, clientId),
    })),

  updateDraftQuadrant: (clientId, quadrant) =>
    set((state) => ({
      draftTasks: sortDraftTasks(
        state.draftTasks.map((item) =>
          item.clientId === clientId ? { ...item, quadrant } : item
        )
      ),
      issues: omitKey(state.issues, clientId),
    })),

  updateDraftDeadline: (clientId, deadline) =>
    set((state) => ({
      draftTasks: state.draftTasks.map((item) =>
        item.clientId === clientId ? { ...item, deadline } : item
      ),
      issues: omitKey(state.issues, clientId),
    })),

  applySuggestion: (clientId) =>
    set((state) => {
      const suggestion = state.suggestions[clientId];
      if (!suggestion) {
        return state;
      }
      const updated = state.draftTasks.map((item) => {
        if (item.clientId !== clientId) {
          return item;
        }
        return {
          ...item,
          quadrant: suggestion.quadrant ?? item.quadrant,
          deadline:
            suggestion.deadline !== undefined
              ? suggestion.deadline
              : item.deadline,
        };
      });
      return {
        draftTasks: sortDraftTasks(updated),
        issues: omitKey(state.issues, clientId),
        suggestions: omitKey(state.suggestions, clientId),
      };
    }),

  removeDraft: (clientId) =>
    set((state) => {
      const next = state.draftTasks.filter(
        (item) => item.clientId !== clientId
      );
      return {
        status: next.length === 0 ? "idle" : state.status,
        draftTasks: next,
        idempotencyKey: next.length === 0 ? null : state.idempotencyKey,
        parseSource: next.length === 0 ? null : state.parseSource,
        issues: omitKey(state.issues, clientId),
        suggestions: omitKey(state.suggestions, clientId),
      };
    }),

  addManualDraft: () => {
    const clientId = crypto.randomUUID();
    const newItem: DraftTaskItem = {
      clientId,
      title: "",
      quadrant: "DECIDE",
      deadline: null,
    };
    set((state) => ({
      status: "draft",
      idempotencyKey: state.idempotencyKey ?? crypto.randomUUID(),
      draftTasks: [...state.draftTasks, newItem],
      focusedDraftId: clientId,
    }));
    return clientId;
  },

  clearFocusedDraft: () => set({ focusedDraftId: null }),

  clearDrafts: () => {
    currentConfirmRunId = ++confirmRunCounter;
    get().abortController?.abort();
    set({
      status: "idle",
      draftTasks: [],
      idempotencyKey: null,
      issues: {},
      suggestions: {},
      parseSource: null,
      sourceDocId: null,
      sourceMatkulId: null,
      focusedDraftId: null,
      abortController: null,
    });
  },

  confirmDraft: async (userId, onNavigateMatrix, confirmPastDeadline = false) => {
    const { status, draftTasks, idempotencyKey, sourceDocId, sourceMatkulId } = get();
    if (activeConfirmRun || status === "confirming" || draftTasks.length === 0) {
      return false;
    }

    const titleIssues: Record<string, string[]> = {};
    for (const item of draftTasks) {
      const check = validateTaskTitle(item.title);
      if (!check.ok) {
        titleIssues[item.clientId] = [check.message];
      }
    }

    const activeKey = idempotencyKey ?? crypto.randomUUID();
    const validation = validateConfirmTasksRequest(
      draftTasks.map((item) => ({
        clientId: item.clientId,
        title: item.title.trim(),
        quadrant: item.quadrant,
        deadline: item.deadline,
      })),
      activeKey
    );

    if (Object.keys(titleIssues).length > 0 || !validation.ok) {
      const mergedIssues: Record<string, string[]> = {
        ...(!validation.ok ? validation.issuesByClientId : {}),
        ...titleIssues,
      };
      const firstIssueId = Object.keys(mergedIssues)[0] ?? null;
      set({
        issues: mergedIssues,
        focusedDraftId: firstIssueId,
      });
      toast.error(
        "Pastikan semua tugas memiliki judul valid (maks. 150 karakter)."
      );
      return false;
    }

    const controller = new AbortController();
    const runId = ++confirmRunCounter;
    currentConfirmRunId = runId;
    const isDiscarded = () => currentConfirmRunId !== runId;
    activeConfirmRun = true;
    set({
      status: "confirming",
      idempotencyKey: activeKey,
      issues: {},
      suggestions: {},
      abortController: controller,
    });

    const savedClientIds = new Set<string>();
    const savedTaskIds: string[] = [];
    const failedItems: DraftTaskItem[] = [];
    let aborted = false;

    try {
      const addTask = useMatrixStore.getState().addTask;

      for (const item of draftTasks) {
        if (controller.signal.aborted) {
          aborted = true;
          break;
        }

        const ok = await addTask(userId, {
          id: item.clientId,
          judul: item.title.trim(),
          quadrant: item.quadrant,
          deadline: item.deadline ?? "",
          confirmPastDeadline,
          matkulId: sourceMatkulId ?? null,
        });

        if (ok) {
          savedClientIds.add(item.clientId);
          savedTaskIds.push(item.clientId);
        } else {
          failedItems.push(item);
        }

        if (controller.signal.aborted) {
          aborted = true;
          break;
        }
      }

      let failedLinkCount = 0;
      if (sourceDocId && savedTaskIds.length > 0) {
        const linkResults = await Promise.all(
          savedTaskIds.map((taskId) =>
            useMatrixStore.getState().syncTaskLinks(taskId, [sourceDocId])
          )
        );
        failedLinkCount = linkResults.filter((linked) => !linked).length;
      }

      if (savedTaskIds.length > 0) {
        useMatrixStore.setState({ recentTaskIds: savedTaskIds });
      }

      if (isDiscarded()) {
        return false;
      }

      if (aborted) {
        const remainingItems = draftTasks.filter(
          (item) => !savedClientIds.has(item.clientId)
        );
        if (remainingItems.length === 0) {
          useRuangPahamStore.getState().setInputText("");
          set({
            status: "idle",
            draftTasks: [],
            idempotencyKey: null,
            issues: {},
            suggestions: {},
            parseSource: null,
            sourceDocId: null,
            sourceMatkulId: null,
            focusedDraftId: null,
            abortController: null,
          });
        } else {
          set({
            status: "draft",
            draftTasks: remainingItems,
            abortController: null,
          });
        }
        return false;
      }

      if (failedItems.length === 0) {
        useRuangPahamStore.getState().setInputText("");
        set({
          status: "idle",
          draftTasks: [],
          idempotencyKey: null,
          issues: {},
          suggestions: {},
          parseSource: null,
          sourceDocId: null,
          sourceMatkulId: null,
          focusedDraftId: null,
          abortController: null,
        });
        if (failedLinkCount > 0) {
          toast.error(
            `${savedTaskIds.length} tugas tersimpan, tetapi ${failedLinkCount} tautan dokumen gagal disinkronkan.`
          );
        } else {
          toast.success(`${savedTaskIds.length} tugas ditambahkan ke Matriks`);
        }
        onNavigateMatrix();
        return true;
      }

      set({
        status: "draft",
        draftTasks: failedItems,
        abortController: null,
      });
      const errorMessage =
        failedLinkCount > 0
          ? `${failedItems.length} dari ${draftTasks.length} tugas gagal disimpan dan ${failedLinkCount} tautan dokumen gagal disinkronkan.`
          : `${failedItems.length} dari ${draftTasks.length} tugas gagal disimpan.`;
      toast.error(errorMessage);
      return false;
    } catch (error: unknown) {
      console.error("Gagal mengonfirmasi draf tugas:", error);
      if (isDiscarded()) {
        return false;
      }
      const remainingItems = draftTasks.filter(
        (item) => !savedClientIds.has(item.clientId)
      );
      set({
        status: remainingItems.length > 0 ? "draft" : "idle",
        draftTasks: remainingItems,
        abortController: null,
      });
      if (!controller.signal.aborted) {
        toast.error("Gagal menyimpan tugas, coba lagi");
      }
      return false;
    } finally {
      activeConfirmRun = false;
    }
  },
}));
