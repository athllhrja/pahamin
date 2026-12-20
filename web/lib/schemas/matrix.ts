import { z } from "zod";
import type { MatrixTaskItem, QuadrantKey } from "../../types/domain.ts";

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

export const taskFormSchema = z.object({
  judul: z
    .string()
    .trim()
    .min(1, "Judul tugas wajib diisi.")
    .max(150, "Judul tugas maksimal 150 karakter."),
  mendesak: z.boolean(),
  penting: z.boolean(),
});

export type TaskFormInput = z.infer<typeof taskFormSchema>;

export interface MovedTaskResult {
  nextTasks: MatrixTaskItem[];
  movedTask: MatrixTaskItem;
  reorderedQuadrantUpdates: Array<{ tugas_id: string; posisi: number }>;
}

export function moveTaskInList(
  tasks: MatrixTaskItem[],
  taskId: string,
  targetQuadrant: QuadrantKey,
  targetIndex?: number
): MovedTaskResult | null {
  const existing = tasks.find((item) => item.id === taskId);
  if (!existing) {
    return null;
  }

  const { mendesak, penting } = resolveFlagsFromQuadrant(targetQuadrant);
  const updatedItem: MatrixTaskItem = {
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
