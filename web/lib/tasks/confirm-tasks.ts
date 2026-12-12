import { z } from "zod";
import {
  MAX_TASK_TITLE_LENGTH,
  QUADRANT_KEYS,
  type QuadrantKey,
} from "@/lib/schemas/matrix";

export const CONFIRM_TIMEOUT_MS = 20_000;

const isoDatePattern = /^\d{4}-\d{2}-\d{2}$/;

export const confirmTaskInputSchema = z.object({
  clientId: z.string().min(1),
  title: z.string().trim().min(1).max(MAX_TASK_TITLE_LENGTH),
  quadrant: z.enum(QUADRANT_KEYS),
  deadline: z.string().regex(isoDatePattern).nullable(),
});

export const confirmTasksRequestSchema = z.object({
  idempotencyKey: z.string().min(1),
  tasks: z.array(confirmTaskInputSchema).min(1),
});

export const confirmedTaskItemSchema = z.object({
  clientId: z.string().min(1),
  id: z.string().min(1),
  title: z.string().min(1),
  quadrant: z.enum(QUADRANT_KEYS),
  deadline: z
    .string()
    .nullable()
    .optional()
    .transform((val) => val ?? null),
  position: z.number(),
});

export const confirmIssueSchema = z.object({
  clientId: z.string().min(1),
  field: z.enum(["title", "quadrant", "deadline"]),
  message: z.string().min(1),
});

export const confirmSuggestionSchema = z.object({
  clientId: z.string().min(1),
  quadrant: z.enum(QUADRANT_KEYS).optional(),
  deadline: z.string().regex(isoDatePattern).nullable().optional(),
});

export const confirmTasksResponseSchema = z.discriminatedUnion("status", [
  z.object({
    status: z.literal("ok"),
    tasks: z.array(confirmedTaskItemSchema),
  }),
  z.object({
    status: z.literal("needs_changes"),
    issues: z.array(confirmIssueSchema).min(1),
    suggestions: z.array(confirmSuggestionSchema).optional(),
  }),
]);

export interface ConfirmTaskInput {
  clientId: string;
  title: string;
  quadrant: QuadrantKey;
  deadline: string | null;
}

export interface ConfirmedTaskItem {
  clientId: string;
  id: string;
  title: string;
  quadrant: QuadrantKey;
  deadline: string | null;
  position: number;
}

export interface ConfirmTaskIssue {
  clientId: string;
  field: "title" | "quadrant" | "deadline";
  message: string;
}

export interface ConfirmTaskSuggestion {
  clientId: string;
  quadrant?: QuadrantKey;
  deadline?: string | null;
}

export type ConfirmTasksResult =
  | { kind: "ok"; tasks: ConfirmedTaskItem[] }
  | {
      kind: "needs_changes";
      issues: ConfirmTaskIssue[];
      suggestions: ConfirmTaskSuggestion[];
    }
  | { kind: "fallback_local" };

export async function confirmTasks(
  tasks: ConfirmTaskInput[],
  idempotencyKey: string,
  signal?: AbortSignal
): Promise<ConfirmTasksResult> {
  const validated = confirmTasksRequestSchema.safeParse({
    idempotencyKey,
    tasks,
  });
  if (!validated.success) {
    throw new Error("Data tugas tidak valid untuk dikonfirmasi.");
  }

  if (process.env.NEXT_PUBLIC_TASK_PARSER === "local") {
    return { kind: "fallback_local" };
  }

  const controller = new AbortController();
  let timedOut = false;
  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, CONFIRM_TIMEOUT_MS);

  const handleExternalAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) {
      clearTimeout(timeoutId);
      throw new DOMException("Aborted", "AbortError");
    }
    signal.addEventListener("abort", handleExternalAbort, { once: true });
  }

  try {
    const response = await fetch("/api/tasks/confirm", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(validated.data),
      signal: controller.signal,
    });

    if (
      response.status === 404 ||
      response.status === 501 ||
      response.status === 503
    ) {
      return { kind: "fallback_local" };
    }

    if (!response.ok) {
      throw new Error("Gagal menghubungi server, coba lagi");
    }

    const payload: unknown = await response.json();
    const parsed = confirmTasksResponseSchema.safeParse(payload);
    if (!parsed.success) {
      throw new Error("Format respons konfirmasi tidak valid.");
    }

    if (parsed.data.status === "ok") {
      return { kind: "ok", tasks: parsed.data.tasks };
    }

    return {
      kind: "needs_changes",
      issues: parsed.data.issues,
      suggestions: parsed.data.suggestions ?? [],
    };
  } catch (error: unknown) {
    if (signal?.aborted) {
      throw error;
    }
    if (timedOut) {
      throw new Error("Gagal menghubungi server, coba lagi");
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
    signal?.removeEventListener("abort", handleExternalAbort);
  }
}
