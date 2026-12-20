import { listTasksHandler, createTaskHandler } from "@backend/controllers/tasks";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function GET(request: Request) {
  return listTasksHandler(request, () => createClient(true));
}

export async function POST(request: Request) {
  return createTaskHandler(request, () => createClient(true));
}
