import { create } from "zustand";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import {
  getNormalizedTaskStatus,
  getQuadrantFlags,
  getTaskQuadrant,
  validateTaskTitle,
  type MatrixTaskItem,
  type QuadrantKey,
  type TaskStatus,
} from "@/lib/schemas/matrix";
import { validateTaskDeadline } from "@/lib/utils/classify-task";

export type MatrixStatusFilter = "all" | "active" | "completed" | "archived";

export interface AddTaskOverride {
  judul?: string;
  quadrant?: QuadrantKey;
  deadline?: string;
  confirmPastDeadline?: boolean;
  matkulId?: string | null;
}

export interface UpdateTaskDetailsPayload {
  judul: string;
  quadrant: QuadrantKey;
  tenggat: string | null;
  status?: TaskStatus;
  matkulId?: string | null;
  linkedDocIds?: string[];
}

interface MatrixState {
  tasks: MatrixTaskItem[];
  inputText: string;
  selectedQuadrant: QuadrantKey;
  selectedDeadline: string;
  searchQuery: string;
  statusFilter: MatrixStatusFilter;
  courseFilter: string;
  isRecording: boolean;
  recentTaskIds: string[];
  hydrate: (initialTasks: MatrixTaskItem[]) => void;
  mergeConfirmedTasks: (confirmed: MatrixTaskItem[]) => void;
  clearRecentTaskIds: () => void;
  applyRealtimeUpsert: (task: MatrixTaskItem) => void;
  applyRealtimeDelete: (taskId: string) => void;
  setInputText: (value: string) => void;
  setSelectedQuadrant: (quadrant: QuadrantKey) => void;
  setSelectedDeadline: (deadline: string) => void;
  setSearchQuery: (query: string) => void;
  setStatusFilter: (filter: MatrixStatusFilter) => void;
  setCourseFilter: (courseId: string) => void;
  setIsRecording: (recording: boolean) => void;
  addTask: (userId: string, override?: AddTaskOverride) => Promise<boolean>;
  toggleTaskDone: (taskId: string) => Promise<void>;
  setTaskStatus: (taskId: string, nextStatus: TaskStatus) => Promise<boolean>;
  escalateTaskToDo: (taskId: string) => Promise<boolean>;
  syncTaskLinks: (taskId: string, linkedDocIds: string[]) => Promise<boolean>;
  editTaskTitle: (taskId: string, nextTitle: string) => Promise<boolean>;
  updateTaskDetails: (
    taskId: string,
    payload: UpdateTaskDetailsPayload
  ) => Promise<boolean>;
  deleteTask: (taskId: string) => Promise<void>;
  reorderTasks: (
    taskId: string,
    destinationQuadrant: QuadrantKey,
    destinationIndex: number
  ) => Promise<void>;
}

const CONFLICT_ERROR_MESSAGE =
  "Perubahan ditolak karena tugas baru saja diubah di sesi lain. Data terbaru telah dimuat.";
const DELETED_CONFLICT_MESSAGE = "Tugas ini sudah dihapus di sesi lain.";
const TASK_SELECT_COLUMNS =
  "tugas_id, judul, mendesak, penting, selesai, posisi, tenggat, diperbarui_pada, status_tugas, selesai_pada, matkul_id";

function hasSupabaseConfig(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

function isMissingColumnError(error: { code?: string; message?: string }): boolean {
  return (
    error.code === "42703" ||
    error.code === "PGRST204" ||
    error.code === "42501" ||
    Boolean(error.message?.includes("tenggat")) ||
    Boolean(error.message?.includes("status_tugas")) ||
    Boolean(error.message?.includes("selesai_pada")) ||
    Boolean(error.message?.includes("matkul_id"))
  );
}

function mapDbTaskRow(row: Record<string, unknown>): MatrixTaskItem {
  const selesai = Boolean(row.selesai);
  const rawStatus = row.status_tugas;
  const status: TaskStatus =
    rawStatus === "TODO" ||
    rawStatus === "IN_PROGRESS" ||
    rawStatus === "DONE" ||
    rawStatus === "ARCHIVED"
      ? rawStatus
      : selesai
        ? "DONE"
        : "TODO";
  return {
    id: String(row.tugas_id),
    judul: String(row.judul),
    mendesak: Boolean(row.mendesak),
    penting: Boolean(row.penting),
    selesai: status === "DONE" || selesai,
    posisi: typeof row.posisi === "number" ? row.posisi : 0,
    tenggat: typeof row.tenggat === "string" ? row.tenggat : null,
    diperbaruiPada:
      typeof row.diperbarui_pada === "string" ? row.diperbarui_pada : null,
    status,
    selesaiPada: typeof row.selesai_pada === "string" ? row.selesai_pada : null,
    matkulId: row.matkul_id ? String(row.matkul_id) : null,
  };
}

type OptimisticUpdateResult =
  | { status: "ok"; updated?: MatrixTaskItem }
  | { status: "conflict"; serverTask: MatrixTaskItem }
  | { status: "deleted" }
  | { status: "error"; error: { code?: string; message?: string } };

interface ChainableFilter {
  eq?: (col: string, val: string) => ChainableSelect;
  then?: PromiseLike<{ error: { code?: string; message?: string } | null }>["then"];
}

interface ChainableSelect {
  select: (cols: string) => Promise<{
    data: Array<Record<string, unknown>> | null;
    error: { code?: string; message?: string } | null;
  }>;
}

async function runTaskMutationWithLock(
  supabase: ReturnType<typeof createClient>,
  taskId: string,
  fields: Record<string, unknown>,
  expectedUpdatedAt: string | null | undefined
): Promise<OptimisticUpdateResult> {
  const firstStep = supabase
    .from("tugas")
    .update(fields)
    .eq("tugas_id", taskId) as unknown as ChainableFilter &
    PromiseLike<{ error: { code?: string; message?: string } | null }>;

  if (!expectedUpdatedAt || typeof firstStep.eq !== "function") {
    const res = await firstStep;
    if (res.error) {
      return { status: "error", error: res.error };
    }
    return { status: "ok" };
  }

  const lockedRes = await firstStep
    .eq("diperbarui_pada", expectedUpdatedAt)
    .select(TASK_SELECT_COLUMNS);

  if (lockedRes.error) {
    return { status: "error", error: lockedRes.error };
  }

  if (Array.isArray(lockedRes.data) && lockedRes.data.length > 0) {
    return { status: "ok", updated: mapDbTaskRow(lockedRes.data[0]) };
  }

  const latestRes = await supabase
    .from("tugas")
    .select(TASK_SELECT_COLUMNS)
    .eq("tugas_id", taskId)
    .maybeSingle();

  if (latestRes.error) {
    return { status: "error", error: latestRes.error };
  }
  if (!latestRes.data) {
    return { status: "deleted" };
  }
  return {
    status: "conflict",
    serverTask: mapDbTaskRow(latestRes.data as Record<string, unknown>),
  };
}

function resolveConflictTasks(
  previousTasks: MatrixTaskItem[],
  taskId: string,
  result: Extract<OptimisticUpdateResult, { status: "conflict" | "deleted" }>
): MatrixTaskItem[] {
  if (result.status === "deleted") {
    toast.error(DELETED_CONFLICT_MESSAGE);
    return previousTasks.filter((task) => task.id !== taskId);
  }
  toast.error(CONFLICT_ERROR_MESSAGE);
  return previousTasks.map((task) =>
    task.id === taskId ? result.serverTask : task
  );
}

function getOrderedQuadrantTasks(
  tasks: MatrixTaskItem[],
  quadrant: QuadrantKey
): MatrixTaskItem[] {
  return tasks
    .filter((task) => getTaskQuadrant(task) === quadrant)
    .sort((a, b) => a.posisi - b.posisi);
}

export function selectPriorityTasks(
  tasks: MatrixTaskItem[],
  limit: number
): MatrixTaskItem[] {
  if (limit <= 0) {
    return [];
  }

  return tasks
    .filter((task) => {
      const st = getNormalizedTaskStatus(task);
      return !task.selesai && st !== "DONE" && st !== "ARCHIVED";
    })
    .sort((a, b) => {
      const aIsDo = getTaskQuadrant(a) === "DO" ? 0 : 1;
      const bIsDo = getTaskQuadrant(b) === "DO" ? 0 : 1;
      if (aIsDo !== bIsDo) {
        return aIsDo - bIsDo;
      }

      const aHasDeadline = Boolean(a.tenggat);
      const bHasDeadline = Boolean(b.tenggat);
      if (aHasDeadline && bHasDeadline && a.tenggat !== b.tenggat) {
        return (a.tenggat ?? "").localeCompare(b.tenggat ?? "");
      }
      if (aHasDeadline !== bHasDeadline) {
        return aHasDeadline ? -1 : 1;
      }

      return a.posisi - b.posisi;
    })
    .slice(0, limit);
}

async function insertTaskRow(
  supabase: ReturnType<typeof createClient>,
  payload: Record<string, unknown>
): Promise<{
  error: { code?: string; message?: string } | null;
  diperbaruiPada?: string | null;
}> {
  const inserted = supabase.from("tugas").insert(payload) as unknown as {
    select?: (cols: string) => {
      maybeSingle: () => Promise<{
        data: Record<string, unknown> | null;
        error: { code?: string; message?: string } | null;
      }>;
    };
  } & PromiseLike<{ error: { code?: string; message?: string } | null }>;

  if (typeof inserted.select === "function") {
    const res = await inserted.select("diperbarui_pada").maybeSingle();
    return {
      error: res.error,
      diperbaruiPada:
        typeof res.data?.diperbarui_pada === "string"
          ? res.data.diperbarui_pada
          : null,
    };
  }
  const plain = await inserted;
  return { error: plain.error };
}

export const useMatrixStore = create<MatrixState>((set, get) => ({
  tasks: [],
  inputText: "",
  selectedQuadrant: "DO",
  selectedDeadline: "",
  searchQuery: "",
  statusFilter: "all",
  courseFilter: "all",
  isRecording: false,
  recentTaskIds: [],

  hydrate: (initialTasks) => set({ tasks: initialTasks }),

  mergeConfirmedTasks: (confirmed) =>
    set((state) => {
      const byId = new Map<string, MatrixTaskItem>();
      for (const task of state.tasks) {
        byId.set(task.id, task);
      }
      for (const incoming of confirmed) {
        byId.set(incoming.id, incoming);
      }
      return {
        tasks: Array.from(byId.values()),
        recentTaskIds: confirmed.map((task) => task.id),
      };
    }),

  clearRecentTaskIds: () => set({ recentTaskIds: [] }),

  applyRealtimeUpsert: (incoming) =>
    set((state) => {
      const exists = state.tasks.some((task) => task.id === incoming.id);
      if (exists) {
        return {
          tasks: state.tasks.map((task) =>
            task.id === incoming.id ? { ...task, ...incoming } : task
          ),
        };
      }
      return { tasks: [...state.tasks, incoming] };
    }),

  applyRealtimeDelete: (taskId) =>
    set((state) => ({
      tasks: state.tasks.filter((task) => task.id !== taskId),
    })),

  setInputText: (value) => set({ inputText: value }),

  setSelectedQuadrant: (quadrant) => set({ selectedQuadrant: quadrant }),

  setSelectedDeadline: (deadline) => set({ selectedDeadline: deadline }),

  setSearchQuery: (query) => set({ searchQuery: query }),

  setStatusFilter: (filter) => set({ statusFilter: filter }),

  setCourseFilter: (courseId) => set({ courseFilter: courseId }),

  setIsRecording: (recording) => set({ isRecording: recording }),

  addTask: async (userId, override) => {
    const { inputText, selectedQuadrant, selectedDeadline, tasks } = get();
    const rawTitle = override?.judul ?? inputText;
    const targetQuadrant = override?.quadrant ?? selectedQuadrant;
    const rawDeadline = override?.deadline ?? selectedDeadline;
    const isExternalInput = override !== undefined;

    const validated = validateTaskTitle(rawTitle);
    if (!validated.ok) {
      toast.error(validated.message);
      return false;
    }

    const deadlineCheck = validateTaskDeadline(rawDeadline, {
      allowPast: override?.confirmPastDeadline,
    });
    if (!deadlineCheck.ok) {
      toast.error(deadlineCheck.message);
      return false;
    }

    const flags = getQuadrantFlags(targetQuadrant);
    const quadrantTasks = getOrderedQuadrantTasks(tasks, targetQuadrant);
    const nextPos =
      quadrantTasks.length > 0
        ? Math.max(...quadrantTasks.map((t) => t.posisi)) + 1
        : 0;
    const deadlineValue = deadlineCheck.deadline;

    const newTask: MatrixTaskItem = {
      id: crypto.randomUUID(),
      judul: validated.judul,
      mendesak: flags.mendesak,
      penting: flags.penting,
      selesai: false,
      status: "TODO",
      selesaiPada: null,
      posisi: nextPos,
      tenggat: deadlineValue,
      matkulId: override?.matkulId ?? null,
      linkedDocIds: [],
      diperbaruiPada: null,
    };

    const previousTasks = tasks;
    const previousInput = inputText;
    const previousDeadline = selectedDeadline;
    set(
      isExternalInput
        ? { tasks: [...tasks, newTask] }
        : { tasks: [...tasks, newTask], inputText: "", selectedDeadline: "" }
    );

    if (!hasSupabaseConfig()) {
      return true;
    }

    try {
      const supabase = createClient();
      const baseRow = {
        tugas_id: newTask.id,
        user_id: userId,
        judul: newTask.judul,
        mendesak: newTask.mendesak,
        penting: newTask.penting,
        selesai: newTask.selesai,
        posisi: newTask.posisi,
      };
      const payload = {
        ...baseRow,
        ...(deadlineValue ? { tenggat: deadlineValue } : {}),
        ...(newTask.matkulId ? { matkul_id: newTask.matkulId } : {}),
      };

      let insertResult = await insertTaskRow(supabase, payload);

      if (
        insertResult.error &&
        deadlineValue &&
        isMissingColumnError(insertResult.error)
      ) {
        insertResult = await insertTaskRow(supabase, baseRow);
      }

      if (insertResult.error) {
        console.error("Gagal menambahkan tugas ke Supabase:", insertResult.error);
        set(
          isExternalInput
            ? { tasks: previousTasks }
            : {
                tasks: previousTasks,
                inputText: previousInput,
                selectedDeadline: previousDeadline,
              }
        );
        toast.error("Gagal menambahkan tugas. Silakan coba lagi.");
        return false;
      }

      if (insertResult.diperbaruiPada) {
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === newTask.id
              ? { ...task, diperbaruiPada: insertResult.diperbaruiPada }
              : task
          ),
        }));
      }
      return true;
    } catch (error: unknown) {
      console.error("Error saat menambahkan tugas:", error);
      set(
        isExternalInput
          ? { tasks: previousTasks }
          : {
              tasks: previousTasks,
              inputText: previousInput,
              selectedDeadline: previousDeadline,
            }
      );
      toast.error("Gagal menambahkan tugas. Silakan coba lagi.");
      return false;
    }
  },

  toggleTaskDone: async (taskId) => {
    const target = get().tasks.find((task) => task.id === taskId);
    if (!target) {
      return;
    }
    const nextStatus: TaskStatus = target.selesai ? "TODO" : "DONE";
    await get().setTaskStatus(taskId, nextStatus);
  },

  setTaskStatus: async (taskId, nextStatus) => {
    const previousTasks = get().tasks;
    const target = previousTasks.find((task) => task.id === taskId);
    if (!target) {
      return false;
    }

    const nextDone = nextStatus === "DONE";
    const completedAt = nextDone
      ? target.selesaiPada ?? new Date().toISOString()
      : null;

    set({
      tasks: previousTasks.map((task) =>
        task.id === taskId
          ? {
              ...task,
              selesai: nextDone,
              status: nextStatus,
              selesaiPada: completedAt,
            }
          : task
      ),
    });

    if (!hasSupabaseConfig()) {
      return true;
    }

    try {
      const supabase = createClient();
      const fullFields = {
        selesai: nextDone,
        status_tugas: nextStatus,
        selesai_pada: completedAt,
      };
      let result = await runTaskMutationWithLock(
        supabase,
        taskId,
        fullFields,
        target.diperbaruiPada
      );
      if (result.status === "error" && isMissingColumnError(result.error)) {
        result = await runTaskMutationWithLock(
          supabase,
          taskId,
          { selesai: nextDone },
          target.diperbaruiPada
        );
      }

      if (result.status === "conflict" || result.status === "deleted") {
        set({ tasks: resolveConflictTasks(previousTasks, taskId, result) });
        return false;
      }
      if (result.status === "error") {
        console.error("Gagal memperbarui status tugas:", result.error);
        set({ tasks: previousTasks });
        toast.error("Gagal memperbarui status tugas.");
        return false;
      }
      if (result.updated) {
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === taskId
              ? { ...result.updated!, linkedDocIds: target.linkedDocIds }
              : task
          ),
        }));
      }
      return true;
    } catch (error: unknown) {
      console.error("Error saat memperbarui status tugas:", error);
      set({ tasks: previousTasks });
      toast.error("Gagal memperbarui status tugas.");
      return false;
    }
  },

  escalateTaskToDo: async (taskId) => {
    const target = get().tasks.find((task) => task.id === taskId);
    if (!target || getTaskQuadrant(target) !== "DECIDE") {
      return false;
    }
    const ok = await get().updateTaskDetails(taskId, {
      judul: target.judul,
      quadrant: "DO",
      tenggat: target.tenggat ?? null,
      status: getNormalizedTaskStatus(target),
      matkulId: target.matkulId ?? null,
    });
    if (ok) {
      toast.success("Tugas dinaikkan ke kuadran Do.");
    }
    return ok;
  },

  syncTaskLinks: async (taskId, linkedDocIds) => {
    const previousTasks = get().tasks;
    const uniqueDocIds = Array.from(new Set(linkedDocIds));
    set({
      tasks: previousTasks.map((task) =>
        task.id === taskId ? { ...task, linkedDocIds: uniqueDocIds } : task
      ),
    });
    if (!hasSupabaseConfig()) {
      return true;
    }
    try {
      const supabase = createClient();
      const { error: delError } = await supabase
        .from("tugas_dokumen")
        .delete()
        .eq("tugas_id", taskId);
      if (delError) {
        throw delError;
      }
      if (uniqueDocIds.length > 0) {
        const { error: insError } = await supabase
          .from("tugas_dokumen")
          .insert(
            uniqueDocIds.map((docId) => ({ tugas_id: taskId, dokumen_id: docId }))
          );
        if (insError) {
          throw insError;
        }
      }
      return true;
    } catch (error: unknown) {
      console.error("Gagal menyinkronkan tautan dokumen tugas:", error);
      set({ tasks: previousTasks });
      toast.error("Gagal menyimpan tautan dokumen tugas.");
      return false;
    }
  },

  editTaskTitle: async (taskId, nextTitle) => {
    const target = get().tasks.find((task) => task.id === taskId);
    if (!target) {
      return false;
    }
    return get().updateTaskDetails(taskId, {
      judul: nextTitle,
      quadrant: getTaskQuadrant(target),
      tenggat: target.tenggat ?? null,
    });
  },

  updateTaskDetails: async (taskId, payload) => {
    const validated = validateTaskTitle(payload.judul);
    if (!validated.ok) {
      toast.error(validated.message);
      return false;
    }

    const deadlineCheck = validateTaskDeadline(payload.tenggat, {
      allowPast: true,
    });
    if (!deadlineCheck.ok) {
      toast.error(deadlineCheck.message);
      return false;
    }

    const previousTasks = get().tasks;
    const target = previousTasks.find((task) => task.id === taskId);
    if (!target) {
      return false;
    }

    const sourceQuadrant = getTaskQuadrant(target);
    const destQuadrant = payload.quadrant;
    const destFlags = getQuadrantFlags(destQuadrant);
    const deadlineValue = deadlineCheck.deadline;
    const nextStatus = payload.status ?? getNormalizedTaskStatus(target);
    const nextDone = nextStatus === "DONE";
    const nextCompletedAt = nextDone
      ? target.selesaiPada ?? new Date().toISOString()
      : null;
    const nextMatkulId =
      payload.matkulId !== undefined ? payload.matkulId : (target.matkulId ?? null);
    const nextLinkedDocs =
      payload.linkedDocIds !== undefined ? payload.linkedDocIds : (target.linkedDocIds ?? []);

    const changedMap = new Map<string, MatrixTaskItem>();

    if (sourceQuadrant !== destQuadrant) {
      const remainingSource = getOrderedQuadrantTasks(
        previousTasks,
        sourceQuadrant
      )
        .filter((task) => task.id !== taskId)
        .map((task, idx) => ({ ...task, posisi: idx }));

      const destExisting = getOrderedQuadrantTasks(previousTasks, destQuadrant);
      const movedTask: MatrixTaskItem = {
        ...target,
        judul: validated.judul,
        mendesak: destFlags.mendesak,
        penting: destFlags.penting,
        tenggat: deadlineValue,
        status: nextStatus,
        selesai: nextDone,
        selesaiPada: nextCompletedAt,
        matkulId: nextMatkulId,
        linkedDocIds: nextLinkedDocs,
        posisi: destExisting.length,
      };

      for (const item of [...remainingSource, movedTask]) {
        changedMap.set(item.id, item);
      }
    } else {
      changedMap.set(taskId, {
        ...target,
        judul: validated.judul,
        tenggat: deadlineValue,
        status: nextStatus,
        selesai: nextDone,
        selesaiPada: nextCompletedAt,
        matkulId: nextMatkulId,
        linkedDocIds: nextLinkedDocs,
      });
    }

    const nextTasks = previousTasks.map(
      (task) => changedMap.get(task.id) ?? task
    );
    set({ tasks: nextTasks });

    if (!hasSupabaseConfig()) {
      return true;
    }

    try {
      const supabase = createClient();
      const targetUpdated = changedMap.get(taskId);
      const otherUpdates = Array.from(changedMap.values()).filter(
        (task) => task.id !== taskId
      );

      if (targetUpdated) {
        const baseFields = {
          judul: targetUpdated.judul,
          mendesak: targetUpdated.mendesak,
          penting: targetUpdated.penting,
          posisi: targetUpdated.posisi,
        };
        const fieldsWithP1 = {
          ...baseFields,
          tenggat: targetUpdated.tenggat ?? null,
          selesai: nextDone,
          status_tugas: nextStatus,
          selesai_pada: nextCompletedAt,
          matkul_id: nextMatkulId,
        };

        let result = await runTaskMutationWithLock(
          supabase,
          taskId,
          fieldsWithP1,
          target.diperbaruiPada
        );

        if (result.status === "error" && isMissingColumnError(result.error)) {
          result = await runTaskMutationWithLock(
            supabase,
            taskId,
            { ...baseFields, tenggat: targetUpdated.tenggat ?? null },
            target.diperbaruiPada
          );
        }
        if (result.status === "error" && isMissingColumnError(result.error)) {
          result = await runTaskMutationWithLock(
            supabase,
            taskId,
            baseFields,
            target.diperbaruiPada
          );
        }

        if (result.status === "conflict" || result.status === "deleted") {
          set({ tasks: resolveConflictTasks(previousTasks, taskId, result) });
          return false;
        }

        if (result.status === "error") {
          console.error("Gagal memperbarui detail tugas:", result.error);
          set({ tasks: previousTasks });
          toast.error("Gagal memperbarui tugas.");
          return false;
        }

        if (result.updated) {
          set((state) => ({
            tasks: state.tasks.map((task) =>
              task.id === taskId ? { ...result.updated!, linkedDocIds: nextLinkedDocs } : task
            ),
          }));
        }
      }

      if (payload.linkedDocIds !== undefined) {
        await get().syncTaskLinks(taskId, nextLinkedDocs);
      }

      if (otherUpdates.length > 0) {
        const results = await Promise.all(
          otherUpdates.map((task) =>
            supabase
              .from("tugas")
              .update({ posisi: task.posisi })
              .eq("tugas_id", task.id)
          )
        );
        const failed = results.find((res) => res.error);
        if (failed?.error) {
          console.error("Gagal memperbarui posisi tugas:", failed.error);
          set({ tasks: previousTasks });
          toast.error("Gagal memindahkan tugas. Perubahan dikembalikan.");
          return false;
        }
      }

      return true;
    } catch (error: unknown) {
      console.error("Error saat memperbarui detail tugas:", error);
      set({ tasks: previousTasks });
      toast.error("Gagal memperbarui tugas.");
      return false;
    }
  },

  deleteTask: async (taskId) => {
    const previousTasks = get().tasks;
    set({ tasks: previousTasks.filter((task) => task.id !== taskId) });

    if (!hasSupabaseConfig()) {
      toast.success("Tugas dihapus.");
      return;
    }

    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("tugas")
        .delete()
        .eq("tugas_id", taskId);

      if (error) {
        console.error("Gagal menghapus tugas di Supabase:", error);
        set({ tasks: previousTasks });
        toast.error("Gagal menghapus tugas.");
        return;
      }
      toast.success("Tugas dihapus.");
    } catch (error: unknown) {
      console.error("Error saat menghapus tugas:", error);
      set({ tasks: previousTasks });
      toast.error("Gagal menghapus tugas.");
    }
  },

  reorderTasks: async (taskId, destinationQuadrant, destinationIndex) => {
    const previousTasks = get().tasks;
    const movingTask = previousTasks.find((task) => task.id === taskId);
    if (!movingTask) {
      return;
    }

    const sourceQuadrant = getTaskQuadrant(movingTask);
    const destFlags = getQuadrantFlags(destinationQuadrant);

    const sourceList = getOrderedQuadrantTasks(
      previousTasks,
      sourceQuadrant
    ).filter((task) => task.id !== taskId);

    const updatedMoving: MatrixTaskItem = {
      ...movingTask,
      mendesak: destFlags.mendesak,
      penting: destFlags.penting,
    };

    const destBase =
      sourceQuadrant === destinationQuadrant
        ? sourceList
        : getOrderedQuadrantTasks(previousTasks, destinationQuadrant);

    const clampedIndex = Math.max(0, Math.min(destinationIndex, destBase.length));
    const destList = [...destBase];
    destList.splice(clampedIndex, 0, updatedMoving);

    const reindexedDest = destList.map((task, idx) => ({
      ...task,
      posisi: idx,
    }));
    const reindexedSource =
      sourceQuadrant === destinationQuadrant
        ? []
        : sourceList.map((task, idx) => ({ ...task, posisi: idx }));

    const changedMap = new Map<string, MatrixTaskItem>();
    for (const task of [...reindexedSource, ...reindexedDest]) {
      changedMap.set(task.id, task);
    }

    const nextTasks = previousTasks.map(
      (task) => changedMap.get(task.id) ?? task
    );
    set({ tasks: nextTasks });

    if (!hasSupabaseConfig()) {
      return;
    }

    try {
      const supabase = createClient();
      const movedTarget = changedMap.get(taskId);
      if (movedTarget) {
        const moveRes = await runTaskMutationWithLock(
          supabase,
          taskId,
          {
            mendesak: movedTarget.mendesak,
            penting: movedTarget.penting,
            posisi: movedTarget.posisi,
          },
          movingTask.diperbaruiPada
        );

        if (moveRes.status === "conflict" || moveRes.status === "deleted") {
          set({ tasks: resolveConflictTasks(previousTasks, taskId, moveRes) });
          return;
        }
        if (moveRes.status === "error") {
          console.error("Gagal memindahkan/mengurutkan tugas:", moveRes.error);
          set({ tasks: previousTasks });
          toast.error("Gagal memindahkan tugas. Posisi dikembalikan.");
          return;
        }
        if (moveRes.updated) {
          set((state) => ({
            tasks: state.tasks.map((task) =>
              task.id === taskId ? moveRes.updated! : task
            ),
          }));
        }
      }

      const remainingUpdates = Array.from(changedMap.values())
        .filter((task) => task.id !== taskId)
        .map((task) =>
          supabase
            .from("tugas")
            .update({
              mendesak: task.mendesak,
              penting: task.penting,
              posisi: task.posisi,
            })
            .eq("tugas_id", task.id)
        );

      const results = await Promise.all(remainingUpdates);
      const failed = results.find((res) => res.error);
      if (failed?.error) {
        console.error("Gagal memindahkan/mengurutkan tugas:", failed.error);
        set({ tasks: previousTasks });
        toast.error("Gagal memindahkan tugas. Posisi dikembalikan.");
      }
    } catch (error: unknown) {
      console.error("Error saat memindahkan tugas:", error);
      set({ tasks: previousTasks });
      toast.error("Gagal memindahkan tugas. Posisi dikembalikan.");
    }
  },
}));
