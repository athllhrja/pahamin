import type { NextRequest } from "next/server";
import { z } from "zod";
import { forwardTaskRequest } from "@/lib/tasks/task-gateway";

const recommendRequestSchema = z.object({
  tasks: z
    .array(
      z.object({
        task_id: z.string().uuid(),
        title: z.string().trim().min(1).max(150),
        current_quadrant: z.enum(["DO", "DECIDE", "DELEGATE", "DELETE"]),
        deadline: z.string().nullable().optional(),
        estimasi_menit: z.number().int().min(5).max(1440).nullable().optional(),
        prerequisite_title: z.string().nullable().optional(),
        prerequisite_done: z.boolean().optional(),
        status: z.enum(["TODO", "IN_PROGRESS"]).optional(),
      })
    )
    .min(1)
    .max(50),
  exams: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(150),
        date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        course_name: z.string().nullable().optional(),
      })
    )
    .max(30)
    .optional(),
  today: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  timezone: z.string().min(1).max(64),
});

export function POST(request: NextRequest) {
  return forwardTaskRequest(
    request,
    "/tasks/recommend",
    recommendRequestSchema,
    45000,
    "Endpoint /tasks/recommend belum tersedia.",
    "Gagal menyusun rekomendasi prioritas tugas."
  );
}
