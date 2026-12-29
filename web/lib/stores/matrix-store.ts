import { create } from "zustand";
import { toast } from "sonner";
import { logUserActivity } from "@/lib/activity/log-activity";
import { createClient } from "@/lib/supabase/client";
import {
  computeNextRecurrenceDeadline,
  getNormalizedTaskStatus,
  getQuadrantFlags,
  getTaskQuadrant,
  hasUnmetPrerequisite,
  isValidEstimasiMenit,
  parseRecurrenceRule,
  validateTaskTitle,
  wouldCreateDependencyCycle,
  type MatrixTaskItem,
  type QuadrantKey,
  type RecurrenceRule,
  type TaskStatus,
} from "@/lib/schemas/matrix";
import { getJakartaTodayIso, validateTaskDeadline } from "@/lib/tasks/classify-task";

export type MatrixStatusFilter = "all" | "active" | "completed" | "archived";

export interface AddTaskOverride {
  id?: string;
  judul?: string;
  quadrant?: QuadrantKey;
  deadline?: string;
  confirmPastDeadline?: boolean;
  matkulId?: string | null;
  prasyaratTugasId?: string | null;
  estimasiMenit?: number | null;
  aturanUlang?: RecurrenceRule | null;
}

export interface UpdateTaskDetailsPayload {
  judul: string;
  quadrant: QuadrantKey;
  tenggat: string | null;
  status?: TaskStatus;
  matkulId?: string | null;
  linkedDocIds?: string[];
  prasyaratTugasId?: string | null;
  estimasiMenit?: number | null;
  aturanUlang?: RecurrenceRule | null;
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
  pendingTaskIds: string[];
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
  toggleTaskDone: (taskId: string, options?: { confirmOverride?: boolean }) => Promise<boolean>;
  setTaskStatus: (
    taskId: string,
    nextStatus: TaskStatus,
    options?: { confirmOverride?: boolean }
  ) => Promise<boolean>;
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
  "tugas_id, judul, mendesak, penting, selesai, posisi, tenggat, diperbarui_pada, status_tugas, selesai_pada, matkul_id, prasyarat_tugas_id, estimasi_menit, aturan_ulang";
const TASK_P1_SELECT_COLUMNS =
  "tugas_id, judul, mendesak, penting, selesai, posisi, tenggat, diperbarui_pada, status_tugas, selesai_pada, matkul_id";
const TASK_BASE_SELECT_COLUMNS =
  "tugas_id, judul, mendesak, penting, selesai, posisi, tenggat, diperbarui_pada";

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
    Boolean(error.message?.includes("matkul_id")) ||
    Boolean(error.message?.includes("prasyarat_tugas_id")) ||
    Boolean(error.message?.includes("estimasi_menit")) ||
    Boolean(error.message?.includes("aturan_ulang"))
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
    prasyaratTugasId: row.prasyarat_tugas_id ? String(row.prasyarat_tugas_id) : null,
    estimasiMenit: typeof row.estimasi_menit === "number" ? row.estimasi_menit : null,
    aturanUlang: parseRecurrenceRule(row.aturan_ulang),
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

  let lockedRes = await firstStep
    .eq("diperbarui_pada", expectedUpdatedAt)
    .select(TASK_SELECT_COLUMNS);

  if (lockedRes.error && isMissingColumnError(lockedRes.error)) {
    for (const fallbackCols of [TASK_P1_SELECT_COLUMNS, TASK_BASE_SELECT_COLUMNS]) {
      const retry = (supabase
        .from("tugas")
        .update(fields)
        .eq("tugas_id", taskId) as unknown as ChainableFilter)
        .eq?.("diperbarui_pada", expectedUpdatedAt);
      if (!retry) break;
      lockedRes = await retry.select(fallbackCols);
      if (!lockedRes.error || !isMissingColumnError(lockedRes.error)) break;
    }
  }

  if (lockedRes.error) {
    return { status: "error", error: lockedRes.error };
  }

  if (Array.isArray(lockedRes.data) && lockedRes.data.length > 0) {
    return { status: "ok", updated: mapDbTaskRow(lockedRes.data[0]) };
  }

  let latestData: Record<string, unknown> | null = null;
  let latestError: { code?: string; message?: string } | null = null;
  for (const selectCols of [TASK_SELECT_COLUMNS, TASK_P1_SELECT_COLUMNS, TASK_BASE_SELECT_COLUMNS]) {
    const res = await supabase
      .from("tugas")
      .select(selectCols)
      .eq("tugas_id", taskId)
      .maybeSingle();
    latestData = (res.data ?? null) as unknown as Record<string, unknown> | null;
    latestError = res.error;
    if (!latestError || !isMissingColumnError(latestError)) break;
  }

  if (latestError) {
    return { status: "error", error: latestError };
  }
  if (!latestData) {
    return { status: "deleted" };
  }
  return {
    status: "conflict",
    serverTask: mapDbTaskRow(latestData),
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
    task.id === taskId
      ? { ...result.serverTask, linkedDocIds: task.linkedDocIds }
      : task
  );
}

async function updateSiblingTaskPositions(
  supabase: ReturnType<typeof createClient>,
  candidates: MatrixTaskItem[],
  previousTasks: MatrixTaskItem[],
  includeQuadrantFlags: boolean
): Promise<{
  error: { code?: string; message?: string } | null;
  updatedTimestamps: Map<string, string>;
}> {
  const prevById = new Map(previousTasks.map((task) => [task.id, task]));
  const changed = candidates.filter((task) => {
    const prev = prevById.get(task.id);
    if (!prev) return true;
    if (task.posisi !== prev.posisi) return true;
    if (
      includeQuadrantFlags &&
      (task.mendesak !== prev.mendesak || task.penting !== prev.penting)
    ) {
      return true;
    }
    return false;
  });

  const updatedTimestamps = new Map<string, string>();
  if (changed.length === 0) {
    return { error: null, updatedTimestamps };
  }

  const results = await Promise.all(
    changed.map(async (task) => {
      const payload = includeQuadrantFlags
        ? { mendesak: task.mendesak, penting: task.penting, posisi: task.posisi }
        : { posisi: task.posisi };
      const req = supabase
        .from("tugas")
        .update(payload)
        .eq("tugas_id", task.id) as unknown as {
        select?: (cols: string) => Promise<{
          data: Array<Record<string, unknown>> | null;
          error: { code?: string; message?: string } | null;
        }>;
      } & PromiseLike<{ error: { code?: string; message?: string } | null }>;

      if (typeof req.select === "function") {
        const res = await req.select("tugas_id, diperbarui_pada");
        if (res.error) return res.error;
        const ts = res.data?.[0]?.diperbarui_pada;
        if (typeof ts === "string") {
          updatedTimestamps.set(task.id, ts);
        }
        return null;
      }

      const plainRes = await req;
      return plainRes.error ?? null;
    })
  );

  return {
    error: results.find((err) => err !== null) ?? null,
    updatedTimestamps,
  };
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
  const plainRes = await inserted;
  return { error: plainRes.error };
}

async function fetchOwnedTaskById(
  supabase: ReturnType<typeof createClient>,
  userId: string,
  taskId: string
): Promise<{
  task: MatrixTaskItem | null;
  error: { code?: string; message?: string } | null;
}> {
  let latestData: Record<string, unknown> | null = null;
  let latestError: { code?: string; message?: string } | null = null;
  for (const selectCols of [
    TASK_SELECT_COLUMNS,
    TASK_P1_SELECT_COLUMNS,
    TASK_BASE_SELECT_COLUMNS,
  ]) {
    const res = await supabase
      .from("tugas")
      .select(selectCols)
      .eq("tugas_id", taskId)
      .eq("user_id", userId)
      .maybeSingle();
    latestData = (res.data ?? null) as unknown as Record<string, unknown> | null;
    latestError = res.error;
    if (!latestError || !isMissingColumnError(latestError)) {
      break;
    }
  }
  if (latestError || !latestData) {
    return { task: null, error: latestError };
  }
  return { task: mapDbTaskRow(latestData), error: null };
}

function isMatchingIdempotentTask(
  serverTask: MatrixTaskItem,
  expectedTask: MatrixTaskItem
): boolean {
  return (
    serverTask.id === expectedTask.id &&
    serverTask.judul === expectedTask.judul &&
    serverTask.mendesak === expectedTask.mendesak &&
    serverTask.penting === expectedTask.penting &&
    (serverTask.tenggat ?? null) === (expectedTask.tenggat ?? null) &&
    (serverTask.matkulId ?? null) === (expectedTask.matkulId ?? null)
  );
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
  pendingTaskIds: [],

  hydrate: (initialTasks) => set({ tasks: initialTasks, pendingTaskIds: [] }),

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
      tasks: state.tasks
        .filter((task) => task.id !== taskId)
        .map((task) =>
          task.prasyaratTugasId === taskId ? { ...task, prasyaratTugasId: null } : task
        ),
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

    if (!isValidEstimasiMenit(override?.estimasiMenit)) {
      toast.error("Estimasi durasi harus antara 5 sampai 1440 menit.");
      return false;
    }

    const taskId = override?.id ?? crypto.randomUUID();
    if (override?.id && tasks.some((task) => task.id === taskId)) {
      return true;
    }

    const flags = getQuadrantFlags(targetQuadrant);
    const quadrantTasks = getOrderedQuadrantTasks(tasks, targetQuadrant);
    const nextPos =
      quadrantTasks.length > 0
        ? Math.max(...quadrantTasks.map((t) => t.posisi)) + 1
        : 0;
    const deadlineValue = deadlineCheck.deadline;

    const newTask: MatrixTaskItem = {
      id: taskId,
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
      prasyaratTugasId: override?.prasyaratTugasId ?? null,
      estimasiMenit: override?.estimasiMenit ?? null,
      aturanUlang: override?.aturanUlang ?? null,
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
        ...(newTask.prasyaratTugasId ? { prasyarat_tugas_id: newTask.prasyaratTugasId } : {}),
        ...(newTask.estimasiMenit ? { estimasi_menit: newTask.estimasiMenit } : {}),
        ...(newTask.aturanUlang ? { aturan_ulang: newTask.aturanUlang } : {}),
      };

      let insertResult = await insertTaskRow(supabase, payload);

      if (
        insertResult.error &&
        (deadlineValue ||
          newTask.matkulId ||
          newTask.prasyaratTugasId ||
          newTask.estimasiMenit ||
          newTask.aturanUlang) &&
        isMissingColumnError(insertResult.error)
      ) {
        insertResult = await insertTaskRow(supabase, baseRow);
      }

      if (insertResult.error) {
        if (override?.id && insertResult.error.code === "23505") {
          const existing = await fetchOwnedTaskById(supabase, userId, newTask.id);
          const verifiedTask = existing.task;
          if (
            !existing.error &&
            verifiedTask &&
            isMatchingIdempotentTask(verifiedTask, newTask)
          ) {
            set((state) => ({
              tasks: state.tasks.map((task) =>
                task.id === newTask.id
                  ? { ...verifiedTask, linkedDocIds: task.linkedDocIds }
                  : task
              ),
            }));
            return true;
          }
        }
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
      void logUserActivity({
        userId,
        aksi: "buat_tugas",
        entitasJenis: "tugas",
        entitasId: newTask.id,
        ringkasan: `Menambahkan tugas "${newTask.judul}"`,
      });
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

  toggleTaskDone: async (taskId, options) => {
    const target = get().tasks.find((task) => task.id === taskId);
    if (!target) {
      return false;
    }
    const nextStatus: TaskStatus = target.selesai ? "TODO" : "DONE";
    return get().setTaskStatus(taskId, nextStatus, options);
  },

  setTaskStatus: async (taskId, nextStatus, options) => {
    if (get().pendingTaskIds.includes(taskId)) {
      return false;
    }
    const previousTasks = get().tasks;
    const target = previousTasks.find((task) => task.id === taskId);
    if (!target) {
      return false;
    }

    const prevStatus = getNormalizedTaskStatus(target);
    if (nextStatus === "DONE" && !options?.confirmOverride) {
      const depCheck = hasUnmetPrerequisite(previousTasks, taskId);
      if (depCheck.blocked) {
        toast.error(
          `Prasyarat "${depCheck.prerequisite?.judul}" belum selesai. Konfirmasi penyelesaian terlebih dahulu.`
        );
        return false;
      }
    }

    const nextDone = nextStatus === "DONE";
    const completedAt = nextDone
      ? target.selesaiPada ?? new Date().toISOString()
      : null;
    const recurringRule = target.aturanUlang ?? null;
    const shouldSpawnRecurrence =
      nextStatus === "DONE" && prevStatus !== "DONE" && Boolean(recurringRule);
    const spawnedTask: MatrixTaskItem | null =
      shouldSpawnRecurrence && recurringRule
        ? {
            id: crypto.randomUUID(),
            judul: target.judul,
            mendesak: target.mendesak,
            penting: target.penting,
            selesai: false,
            status: "TODO",
            selesaiPada: null,
            posisi: target.posisi + 1,
            tenggat: computeNextRecurrenceDeadline(
              target.tenggat,
              recurringRule,
              getJakartaTodayIso()
            ),
            matkulId: target.matkulId ?? null,
            linkedDocIds: target.linkedDocIds ?? [],
            prasyaratTugasId: null,
            estimasiMenit: target.estimasiMenit ?? null,
            aturanUlang: recurringRule,
            diperbaruiPada: null,
          }
        : null;

    if (!hasSupabaseConfig()) {
      const updatedList = previousTasks.map((task) =>
        task.id === taskId
          ? {
              ...task,
              selesai: nextDone,
              status: nextStatus,
              selesaiPada: completedAt,
              aturanUlang: shouldSpawnRecurrence ? null : task.aturanUlang,
            }
          : task
      );
      set({
        tasks: spawnedTask ? [...updatedList, spawnedTask] : updatedList,
      });
      return true;
    }

    const restoreTargetOnly = (tasks: MatrixTaskItem[]) =>
      tasks
        .filter((task) => !spawnedTask || task.id !== spawnedTask.id)
        .map((task) => (task.id === taskId ? target : task));

    set((state) => {
      const mapped = state.tasks.map((task) =>
        task.id === taskId
          ? {
              ...task,
              selesai: nextDone,
              status: nextStatus,
              selesaiPada: completedAt,
              aturanUlang: shouldSpawnRecurrence ? null : task.aturanUlang,
            }
          : task
      );
      return {
        pendingTaskIds: state.pendingTaskIds.includes(taskId)
          ? state.pendingTaskIds
          : [...state.pendingTaskIds, taskId],
        tasks: spawnedTask ? [...mapped, spawnedTask] : mapped,
      };
    });

    try {
      const supabase = createClient();
      const fullFields: Record<string, unknown> = {
        selesai: nextDone,
        status_tugas: nextStatus,
        selesai_pada: completedAt,
        ...(shouldSpawnRecurrence ? { aturan_ulang: null } : {}),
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
        set((state) => ({
          tasks: resolveConflictTasks(restoreTargetOnly(state.tasks), taskId, result),
        }));
        return false;
      }
      if (result.status === "error") {
        console.error("Gagal memperbarui status tugas:", result.error);
        set((state) => ({ tasks: restoreTargetOnly(state.tasks) }));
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
      if (spawnedTask) {
        const authResult = await supabase.auth?.getUser?.();
        const spawnedUserId = authResult?.data?.user?.id;
        const spawnPayload: Record<string, unknown> = {
          tugas_id: spawnedTask.id,
          ...(spawnedUserId ? { user_id: spawnedUserId } : {}),
          judul: spawnedTask.judul,
          mendesak: spawnedTask.mendesak,
          penting: spawnedTask.penting,
          selesai: false,
          status_tugas: "TODO",
          posisi: spawnedTask.posisi,
          tenggat: spawnedTask.tenggat,
          ...(spawnedTask.matkulId ? { matkul_id: spawnedTask.matkulId } : {}),
          ...(spawnedTask.estimasiMenit ? { estimasi_menit: spawnedTask.estimasiMenit } : {}),
          ...(spawnedTask.aturanUlang ? { aturan_ulang: spawnedTask.aturanUlang } : {}),
        };
        const spawnRes = await insertTaskRow(supabase, spawnPayload);
        if (!spawnRes.error && spawnRes.diperbaruiPada) {
          set((state) => ({
            tasks: state.tasks.map((task) =>
              task.id === spawnedTask.id
                ? { ...task, diperbaruiPada: spawnRes.diperbaruiPada }
                : task
            ),
          }));
        }
        toast.success(`Tugas berulang periode berikutnya dijadwalkan (${spawnedTask.tenggat}).`);
      }
      if (nextStatus === "DONE" || nextStatus === "ARCHIVED") {
        void logUserActivity({
          aksi: nextStatus === "DONE" ? "selesai_tugas" : "arsip_tugas",
          entitasJenis: "tugas",
          entitasId: taskId,
          ringkasan: `${nextStatus === "DONE" ? "Menyelesaikan" : "Mengarsipkan"} tugas "${target.judul}"`,
        });
      }
      return true;
    } catch (error: unknown) {
      console.error("Error saat memperbarui status tugas:", error);
      set((state) => ({ tasks: restoreTargetOnly(state.tasks) }));
      toast.error("Gagal memperbarui status tugas.");
      return false;
    } finally {
      set((state) => ({
        pendingTaskIds: state.pendingTaskIds.filter((id) => id !== taskId),
      }));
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

    if (
      payload.estimasiMenit !== undefined &&
      !isValidEstimasiMenit(payload.estimasiMenit)
    ) {
      toast.error("Estimasi durasi harus antara 5 sampai 1440 menit.");
      return false;
    }

    const previousTasks = get().tasks;
    const target = previousTasks.find((task) => task.id === taskId);
    if (!target) {
      return false;
    }

    const nextPrereqId =
      payload.prasyaratTugasId !== undefined
        ? payload.prasyaratTugasId
        : (target.prasyaratTugasId ?? null);

    if (wouldCreateDependencyCycle(previousTasks, taskId, nextPrereqId)) {
      toast.error("Ketergantungan melingkar (siklus) antar tugas tidak diizinkan.");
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
    const nextEstimasiMenit =
      payload.estimasiMenit !== undefined ? payload.estimasiMenit : (target.estimasiMenit ?? null);
    const nextAturanUlang =
      payload.aturanUlang !== undefined ? payload.aturanUlang : (target.aturanUlang ?? null);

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
        prasyaratTugasId: nextPrereqId,
        estimasiMenit: nextEstimasiMenit,
        aturanUlang: nextAturanUlang,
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
        prasyaratTugasId: nextPrereqId,
        estimasiMenit: nextEstimasiMenit,
        aturanUlang: nextAturanUlang,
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
        const fieldsWithP2 = {
          ...fieldsWithP1,
          prasyarat_tugas_id: nextPrereqId,
          estimasi_menit: nextEstimasiMenit,
          aturan_ulang: nextAturanUlang,
        };

        let result = await runTaskMutationWithLock(
          supabase,
          taskId,
          fieldsWithP2,
          target.diperbaruiPada
        );

        if (result.status === "error" && isMissingColumnError(result.error)) {
          result = await runTaskMutationWithLock(
            supabase,
            taskId,
            fieldsWithP1,
            target.diperbaruiPada
          );
        }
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
          const isCycle = Boolean(result.error.message?.includes("CYCLIC_DEPENDENCY"));
          toast.error(
            isCycle
              ? "Ketergantungan melingkar (siklus) antar tugas ditolak."
              : "Gagal memperbarui tugas."
          );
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
        const siblingRes = await updateSiblingTaskPositions(
          supabase,
          otherUpdates,
          previousTasks,
          false
        );
        if (siblingRes.error) {
          console.error("Gagal memperbarui posisi tugas:", siblingRes.error);
          set({ tasks: previousTasks });
          toast.error("Gagal memindahkan tugas. Perubahan dikembalikan.");
          return false;
        }
        if (siblingRes.updatedTimestamps.size > 0) {
          set((state) => ({
            tasks: state.tasks.map((task) => {
              const ts = siblingRes.updatedTimestamps.get(task.id);
              return ts ? { ...task, diperbaruiPada: ts } : task;
            }),
          }));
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
    const deletedTarget = previousTasks.find((task) => task.id === taskId);
    set({
      tasks: previousTasks
        .filter((task) => task.id !== taskId)
        .map((task) =>
          task.prasyaratTugasId === taskId ? { ...task, prasyaratTugasId: null } : task
        ),
    });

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
      if (deletedTarget) {
        void logUserActivity({
          aksi: "hapus_tugas",
          entitasJenis: "tugas",
          entitasId: taskId,
          ringkasan: `Menghapus tugas "${deletedTarget.judul}"`,
        });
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
              task.id === taskId
                ? { ...moveRes.updated!, linkedDocIds: movingTask.linkedDocIds }
                : task
            ),
          }));
        }
      }

      const remainingUpdates = Array.from(changedMap.values()).filter(
        (task) => task.id !== taskId
      );
      const siblingRes = await updateSiblingTaskPositions(
        supabase,
        remainingUpdates,
        previousTasks,
        true
      );
      if (siblingRes.error) {
        console.error("Gagal memindahkan/mengurutkan tugas:", siblingRes.error);
        set({ tasks: previousTasks });
        toast.error("Gagal memindahkan tugas. Posisi dikembalikan.");
        return;
      }
      if (siblingRes.updatedTimestamps.size > 0) {
        set((state) => ({
          tasks: state.tasks.map((task) => {
            const ts = siblingRes.updatedTimestamps.get(task.id);
            return ts ? { ...task, diperbaruiPada: ts } : task;
          }),
        }));
      }
    } catch (error: unknown) {
      console.error("Error saat memindahkan tugas:", error);
      set({ tasks: previousTasks });
      toast.error("Gagal memindahkan tugas. Posisi dikembalikan.");
    }
  },
}));
