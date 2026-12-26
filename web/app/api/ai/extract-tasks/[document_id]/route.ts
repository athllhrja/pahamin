import type { NextRequest } from "next/server";
import { z } from "zod";
import { forwardAiRequest } from "@/lib/ai/gateway";
import { extractTasksRequestSchema } from "@/lib/schemas/ruang-paham";

const documentIdParamSchema = z.string().uuid();

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ document_id: string }> }
) {
  const { document_id } = await context.params;
  const parsedParam = documentIdParamSchema.safeParse(document_id);
  const targetId = parsedParam.success ? parsedParam.data : "invalid";
  return forwardAiRequest(
    request,
    `/documents/${targetId}/extract-tasks`,
    extractTasksRequestSchema,
    {
      allowEmptyBody: true,
      pathValidationError: parsedParam.success
        ? undefined
        : "ID dokumen tidak valid.",
    }
  );
}
