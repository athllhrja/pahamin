import { listDocumentsHandler, uploadDocumentHandler } from "@backend/controllers/documents";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function GET(request: Request) {
  return listDocumentsHandler(request, () => createClient(true));
}

export async function POST(request: Request) {
  return uploadDocumentHandler(request, () => createClient(true));
}
