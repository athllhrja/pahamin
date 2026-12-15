import type { NextRequest } from "next/server";
import { forwardAiRequest } from "@/lib/ai/gateway";
import { processDocumentSchema } from "@/lib/schemas/ruang-paham";

export async function POST(request: NextRequest) {
  return forwardAiRequest(request, "/documents/process", processDocumentSchema);
}
