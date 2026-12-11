import { z } from "zod";

export const MAX_TASK_TITLE_LENGTH = 150;

export const QUADRANT_KEYS = ["DO", "DECIDE", "DELEGATE", "DELETE"] as const;

export type QuadrantKey = (typeof QUADRANT_KEYS)[number];

export interface MatrixTaskItem {
  id: string;
  judul: string;
  mendesak: boolean;
  penting: boolean;
  selesai: boolean;
  posisi: number;
  tenggat?: string | null;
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

export function getTaskQuadrant(task: MatrixTaskItem): QuadrantKey {
  if (task.mendesak && task.penting) {
    return "DO";
  }
  if (!task.mendesak && task.penting) {
    return "DECIDE";
  }
  if (task.mendesak && !task.penting) {
    return "DELEGATE";
  }
  return "DELETE";
}

export function getQuadrantFlags(quadrant: QuadrantKey): {
  mendesak: boolean;
  penting: boolean;
} {
  switch (quadrant) {
    case "DO":
      return { mendesak: true, penting: true };
    case "DECIDE":
      return { mendesak: false, penting: true };
    case "DELEGATE":
      return { mendesak: true, penting: false };
    case "DELETE":
      return { mendesak: false, penting: false };
  }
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
