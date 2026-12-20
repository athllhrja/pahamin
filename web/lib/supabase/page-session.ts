import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "./server";
import { requireUser } from "@backend/supabase/session";
import { AppError } from "@backend/errors";
export async function requirePageUser() {
  const client = await createClient();
  try { return await requireUser(client); }
  catch (error) {
    if (error instanceof AppError && error.code === "AUTH_INVALID") redirect("/masuk");
    throw error;
  }
}
