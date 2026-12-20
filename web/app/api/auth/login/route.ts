import { loginHandler } from "@backend/controllers/auth";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  return loginHandler(request, () => createClient(true));
}
