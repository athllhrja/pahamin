import type { NextRequest } from "next/server";
import {
  CONFIRM_TIMEOUT_MS,
  confirmTasksRequestSchema,
} from "@/lib/tasks/confirm-tasks";
import { forwardTaskRequest } from "@/lib/tasks/task-gateway";

export function POST(request: NextRequest) {
  return forwardTaskRequest(
    request,
    "/tasks/confirm",
    confirmTasksRequestSchema,
    CONFIRM_TIMEOUT_MS,
    "Endpoint /tasks/confirm belum tersedia.",
    "Gagal mengonfirmasi tugas di backend."
  );
}
