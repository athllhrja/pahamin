import { z } from "zod";
import {
  MAX_TASK_TITLE_LENGTH,
  QUADRANT_KEYS,
  type QuadrantKey,
} from "@/lib/schemas/matrix";
import {
  classifyTaskText,
  detectDeadlineFromText,
} from "@/lib/utils/classify-task";

export const MAX_NATURAL_INPUT_LENGTH = 1000;
export const PARSE_TIMEOUT_MS = 20_000;

export const TASK_EXAMPLE_PROMPTS = [
  "Besok kuliah jam 8, siang kerjakan laporan praktikum, malam rapikan catatan",
  "Revisi bab 2 skripsi, titip fotokopi ke teman, dan hapus folder lama",
  "Kuis basis data Jumat dan presentasi kelompok minggu depan",
] as const;

export const naturalTaskInputSchema = z
  .string()
  .trim()
  .min(1, "Ceritakan minimal satu kegiatan atau tugas.")
  .max(
    MAX_NATURAL_INPUT_LENGTH,
    `Teks maksimal ${MAX_NATURAL_INPUT_LENGTH} karakter.`
  );

const isoDatePattern = /^\d{4}-\d{2}-\d{2}$/;

export const parsedTaskItemSchema = z.object({
  title: z.string().trim().min(1).max(MAX_TASK_TITLE_LENGTH),
  quadrant: z.enum(QUADRANT_KEYS),
  deadline: z
    .string()
    .regex(isoDatePattern)
    .nullable()
    .optional()
    .transform((val) => val ?? null),
  reason: z.string().optional(),
});

export const parseTasksResponseSchema = z.object({
  tasks: z.array(parsedTaskItemSchema).min(1),
});

export interface ParsedTaskItem {
  title: string;
  quadrant: QuadrantKey;
  deadline: string | null;
  reason?: string;
}

export interface ParseTasksResult {
  tasks: ParsedTaskItem[];
  source: "ai" | "local";
}

function formatTodayIso(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function cleanSegment(raw: string): string {
  return raw
    .trim()
    .replace(/^(?:lalu|kemudian|terus|serta|dan|juga)\s+/i, "")
    .trim();
}

export function parseTasksLocally(
  text: string,
  baseDate: Date = new Date()
): ParseTasksResult {
  const sharedDeadline = detectDeadlineFromText(text, baseDate);
  const rawSegments = text
    .split(/(?:\r?\n|[.,;]+|\s+dan\s+|\s+lalu\s+|\s+kemudian\s+)/i)
    .map(cleanSegment)
    .filter((segment) => segment.length >= 2);

  const segments = rawSegments.length > 0 ? rawSegments : [text.trim()];
  const tasks: ParsedTaskItem[] = segments.map((segment) => {
    const suggestion = classifyTaskText(segment, baseDate);
    const localDeadline =
      suggestion?.suggestedDeadline ??
      detectDeadlineFromText(segment, baseDate) ??
      sharedDeadline;

    return {
      title: segment.slice(0, MAX_TASK_TITLE_LENGTH),
      quadrant: suggestion?.quadrant ?? "DECIDE",
      deadline: localDeadline,
      reason: suggestion?.reason,
    };
  });

  return { tasks, source: "local" };
}

export async function parseTasksFromText(
  text: string,
  signal?: AbortSignal
): Promise<ParseTasksResult> {
  const validated = naturalTaskInputSchema.safeParse(text);
  if (!validated.success) {
    throw new Error(
      validated.error.issues[0]?.message ?? "Teks tugas tidak valid."
    );
  }

  if (process.env.NEXT_PUBLIC_TASK_PARSER === "local") {
    return parseTasksLocally(validated.data);
  }

  const controller = new AbortController();
  let timedOut = false;
  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, PARSE_TIMEOUT_MS);

  const handleExternalAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) {
      clearTimeout(timeoutId);
      throw new DOMException("Aborted", "AbortError");
    }
    signal.addEventListener("abort", handleExternalAbort, { once: true });
  }

  try {
    const response = await fetch("/api/tasks/parse", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        text: validated.data,
        today: formatTodayIso(new Date()),
        timezone: "Asia/Jakarta",
      }),
      signal: controller.signal,
    });

    if (
      response.status === 404 ||
      response.status === 501 ||
      response.status === 503
    ) {
      return parseTasksLocally(validated.data);
    }

    if (!response.ok) {
      throw new Error("Gagal menyusun tugas, coba lagi");
    }

    const payload: unknown = await response.json();
    const parsed = parseTasksResponseSchema.safeParse(payload);
    if (!parsed.success) {
      throw new Error("Format respons pemilahan tugas tidak valid.");
    }

    return {
      tasks: parsed.data.tasks,
      source: "ai",
    };
  } catch (error: unknown) {
    if (signal?.aborted) {
      throw error;
    }
    if (timedOut) {
      throw new Error("Gagal menyusun tugas, coba lagi");
    }
    if (error instanceof TypeError) {
      return parseTasksLocally(validated.data);
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
    signal?.removeEventListener("abort", handleExternalAbort);
  }
}
