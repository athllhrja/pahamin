import { z } from "zod";

export const MAX_TASK_TITLE_LENGTH = 150;

export const QUADRANT_KEYS = ["DO", "DECIDE", "DELEGATE", "DELETE"] as const;

export type QuadrantKey = (typeof QUADRANT_KEYS)[number];

export const TASK_STATUS_KEYS = ["TODO", "IN_PROGRESS", "DONE", "ARCHIVED"] as const;

export type TaskStatus = (typeof TASK_STATUS_KEYS)[number];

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
