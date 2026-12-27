import { z } from "zod";

export const MAX_TASK_TITLE_LENGTH = 150;

export const QUADRANT_KEYS = ["DO", "DECIDE", "DELEGATE", "DELETE"] as const;

export type QuadrantKey = (typeof QUADRANT_KEYS)[number];

export const TASK_STATUS_KEYS = ["TODO", "IN_PROGRESS", "DONE", "ARCHIVED"] as const;

export type TaskStatus = (typeof TASK_STATUS_KEYS)[number];

export type RecurrenceFrequency = "mingguan" | "bulanan";

export interface RecurrenceRule {
  frekuensi: RecurrenceFrequency;
  interval: number;
}

export interface MatrixTaskItem {
  id: string;
  judul: string;
  mendesak: boolean;
  penting: boolean;
  selesai: boolean;
  posisi: number;
  tenggat?: string | null;
  diperbaruiPada?: string | null;
  status?: TaskStatus;
  selesaiPada?: string | null;
  matkulId?: string | null;
  linkedDocIds?: string[];
  prasyaratTugasId?: string | null;
  estimasiMenit?: number | null;
  aturanUlang?: RecurrenceRule | null;
}

export function parseRecurrenceRule(raw: unknown): RecurrenceRule | null {
  if (!raw || typeof raw !== "object") {
    return null;
  }
  const obj = raw as Record<string, unknown>;
  const freq = obj.frekuensi;
  if (freq !== "mingguan" && freq !== "bulanan") {
    return null;
  }
  const rawInterval = typeof obj.interval === "number" ? Math.trunc(obj.interval) : 1;
  return {
    frekuensi: freq,
    interval: Math.min(12, Math.max(1, Number.isFinite(rawInterval) ? rawInterval : 1)),
  };
}

export function isValidEstimasiMenit(minutes: number | null | undefined): boolean {
  if (minutes === null || minutes === undefined) {
    return true;
  }
  return Number.isInteger(minutes) && minutes >= 5 && minutes <= 1440;
}

export function wouldCreateDependencyCycle(
  tasks: Array<Pick<MatrixTaskItem, "id" | "prasyaratTugasId">>,
  taskId: string,
  candidatePrereqId: string | null | undefined
): boolean {
  if (!candidatePrereqId) {
    return false;
  }
  if (candidatePrereqId === taskId) {
    return true;
  }
  const byId = new Map(tasks.map((item) => [item.id, item.prasyaratTugasId ?? null]));
  let cursor: string | null = candidatePrereqId;
  let steps = 0;
  while (cursor && steps <= tasks.length + 1) {
    const next: string | null = byId.get(cursor) ?? null;
    if (next === taskId) {
      return true;
    }
    cursor = next;
    steps += 1;
  }
  return false;
}

export function hasUnmetPrerequisite<
  T extends Pick<MatrixTaskItem, "id" | "judul" | "status" | "selesai" | "prasyaratTugasId">,
>(tasks: T[], taskId: string): { blocked: boolean; prerequisite: T | null } {
  const target = tasks.find((item) => item.id === taskId);
  if (!target?.prasyaratTugasId) {
    return { blocked: false, prerequisite: null };
  }
  const prereq = tasks.find((item) => item.id === target.prasyaratTugasId) ?? null;
  if (!prereq) {
    return { blocked: false, prerequisite: null };
  }
  const status = getNormalizedTaskStatus(prereq);
  const blocked = status === "TODO" || status === "IN_PROGRESS";
  return { blocked, prerequisite: blocked ? prereq : null };
}

export function computeNextRecurrenceDeadline(
  currentDeadline: string | null | undefined,
  rule: RecurrenceRule,
  todayIso: string
): string {
  const interval =
    typeof rule.interval === "number" && Number.isFinite(rule.interval)
      ? Math.max(1, Math.trunc(rule.interval))
      : 1;
  const baseStr =
    currentDeadline && /^\d{4}-\d{2}-\d{2}$/.test(currentDeadline) ? currentDeadline : todayIso;
  const [y, m, d] = baseStr.split("-").map(Number);
  if (rule.frekuensi === "mingguan") {
    const dt = new Date(Date.UTC(y, m - 1, d + 7 * interval));
    return dt.toISOString().slice(0, 10);
  }
  const totalMonths = m - 1 + interval;
  const targetYear = y + Math.floor(totalMonths / 12);
  const targetMonth = totalMonths % 12;
  const lastDayOfTargetMonth = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate();
  const clampedDay = Math.min(d, lastDayOfTargetMonth);
  const dt = new Date(Date.UTC(targetYear, targetMonth, clampedDay));
  return dt.toISOString().slice(0, 10);
}

export function getNormalizedTaskStatus(
  task: Pick<MatrixTaskItem, "status" | "selesai">
): TaskStatus {
  if (
    task.status === "TODO" ||
    task.status === "IN_PROGRESS" ||
    task.status === "DONE" ||
    task.status === "ARCHIVED"
  ) {
    return task.status;
  }
  return task.selesai ? "DONE" : "TODO";
}

export const taskTitleSchema = z
  .string()
  .trim()
  .min(1, "Judul tugas wajib diisi.")
  .max(
    MAX_TASK_TITLE_LENGTH,
    `Judul tugas maksimal ${MAX_TASK_TITLE_LENGTH} karakter.`
  );

export const createTaskSchema = z.object({
  judul: taskTitleSchema,
  quadrant: z.enum(QUADRANT_KEYS),
});

export const taskFormSchema = z.object({
  judul: taskTitleSchema,
  mendesak: z.boolean(),
  penting: z.boolean(),
});

export type TaskFormInput = z.infer<typeof taskFormSchema>;

export function resolveQuadrantFromFlags(
  mendesak: boolean,
  penting: boolean
): QuadrantKey {
  if (mendesak && penting) return "DO";
  if (!mendesak && penting) return "DECIDE";
  if (mendesak && !penting) return "DELEGATE";
  return "DELETE";
}

export function resolveFlagsFromQuadrant(key: QuadrantKey): {
  mendesak: boolean;
  penting: boolean;
} {
  if (key === "DO") return { mendesak: true, penting: true };
  if (key === "DECIDE") return { mendesak: false, penting: true };
  if (key === "DELEGATE") return { mendesak: true, penting: false };
  return { mendesak: false, penting: false };
}

export function getTaskQuadrant(task: MatrixTaskItem): QuadrantKey {
  return resolveQuadrantFromFlags(task.mendesak, task.penting);
}

export function getQuadrantFlags(quadrant: QuadrantKey): {
  mendesak: boolean;
  penting: boolean;
} {
  return resolveFlagsFromQuadrant(quadrant);
}

export function validateTaskTitle(
  judul: string
): { ok: true; judul: string } | { ok: false; message: string } {
  const parsed = taskTitleSchema.safeParse(judul);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Judul tugas tidak valid.",
    };
  }
  return { ok: true, judul: parsed.data };
}

export interface MovedTaskResult<T extends { id: string; mendesak: boolean; penting: boolean; posisi?: number } = MatrixTaskItem> {
  nextTasks: T[];
  movedTask: T;
  reorderedQuadrantUpdates: Array<{ tugas_id: string; posisi: number }>;
}

export function moveTaskInList<
  T extends { id: string; mendesak: boolean; penting: boolean; posisi?: number },
>(
  tasks: T[],
  taskId: string,
  targetQuadrant: QuadrantKey,
  targetIndex?: number
): MovedTaskResult<T> | null {
  const existing = tasks.find((item) => item.id === taskId);
  if (!existing) {
    return null;
  }

  const { mendesak, penting } = resolveFlagsFromQuadrant(targetQuadrant);
  const updatedItem: T = {
    ...existing,
    mendesak,
    penting,
  };

  const remaining = tasks.filter((item) => item.id !== taskId);
  const targetItems = remaining.filter(
    (item) => resolveQuadrantFromFlags(item.mendesak, item.penting) === targetQuadrant
  );
  const otherItems = remaining.filter(
    (item) => resolveQuadrantFromFlags(item.mendesak, item.penting) !== targetQuadrant
  );

  const boundedIndex =
    targetIndex === undefined
      ? 0
      : Math.max(0, Math.min(targetIndex, targetItems.length));

  const nextTargetItems = [...targetItems];
  nextTargetItems.splice(boundedIndex, 0, updatedItem);

  const indexedTargetItems = nextTargetItems.map((item, idx) => ({
    ...item,
    posisi: idx,
  }));

  const normalizedMoved = indexedTargetItems[boundedIndex] ?? updatedItem;

  return {
    nextTasks: [...indexedTargetItems, ...otherItems],
    movedTask: normalizedMoved,
    reorderedQuadrantUpdates: indexedTargetItems.map((item, idx) => ({
      tugas_id: item.id,
      posisi: idx,
    })),
  };
}
