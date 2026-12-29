import { z } from "zod";
import {
  MAX_TASK_TITLE_LENGTH,
  QUADRANT_KEYS,
  type QuadrantKey,
} from "@/lib/schemas/matrix";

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

export interface ConfirmTaskInput {
  clientId: string;
  title: string;
  quadrant: QuadrantKey;
  deadline: string | null;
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

export type ConfirmValidationResult =
  | {
      ok: true;
      data: {
        idempotencyKey: string;
        tasks: ConfirmTaskInput[];
      };
    }
  | {
      ok: false;
      issuesByClientId: Record<string, string[]>;
    };

export function validateConfirmTasksRequest(
  tasks: ConfirmTaskInput[],
  idempotencyKey: string
): ConfirmValidationResult {
  const parsed = confirmTasksRequestSchema.safeParse({
    idempotencyKey,
    tasks,
  });
  if (parsed.success) {
    return { ok: true, data: parsed.data };
  }

  const issuesByClientId: Record<string, string[]> = {};
  for (const issue of parsed.error.issues) {
    const taskIndex = issue.path[0] === "tasks" ? issue.path[1] : undefined;
    if (typeof taskIndex === "number" && tasks[taskIndex]) {
      const clientId = tasks[taskIndex].clientId;
      const list = issuesByClientId[clientId] ?? [];
      list.push(issue.message);
      issuesByClientId[clientId] = list;
    }
  }
  return { ok: false, issuesByClientId };
}
