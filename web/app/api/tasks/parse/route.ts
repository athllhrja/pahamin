import type { NextRequest } from "next/server";
import { z } from "zod";
import {
  MAX_NATURAL_INPUT_LENGTH,
  PARSE_TIMEOUT_MS,
} from "@/lib/tasks/parse-tasks";
import { forwardTaskRequest } from "@/lib/tasks/task-gateway";

const parseRequestSchema = z.object({
  text: z.string().trim().min(1).max(MAX_NATURAL_INPUT_LENGTH),
  today: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  timezone: z.string().min(1),
});

export function POST(request: NextRequest) {
  return forwardTaskRequest(
    request,
    "/tasks/parse",
    parseRequestSchema,
    PARSE_TIMEOUT_MS,
    "Endpoint /tasks/parse belum tersedia.",
    "Gagal memproses tugas di backend AI."
  );
}
