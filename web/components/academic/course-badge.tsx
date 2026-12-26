"use client";

import {
  BookOpen,
  Calculator,
  Code2,
  FlaskConical,
  Landmark,
  PenTool,
} from "lucide-react";
import type { CourseIconKey, CourseItem } from "@/lib/schemas/academic";

const ICON_MAP: Record<CourseIconKey, typeof BookOpen> = {
  book: BookOpen,
  code: Code2,
  flask: FlaskConical,
  calculator: Calculator,
  landmark: Landmark,
  pen: PenTool,
};

export function CourseIcon({
  iconKey,
  className = "h-3.5 w-3.5",
}: {
  iconKey: CourseIconKey;
  className?: string;
}) {
  const Icon = ICON_MAP[iconKey] ?? BookOpen;
  return <Icon className={className} aria-hidden="true" />;
}

export function CourseBadge({ course }: { course: CourseItem }) {
  return (
    <span
      className="inline-flex max-w-full items-center gap-1 rounded-full border border-[#e5e7eb] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#111827] dark:border-border dark:bg-card dark:text-foreground"
    >
      <span
        className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full text-white"
        style={{ backgroundColor: course.warna }}
      >
        <CourseIcon iconKey={course.ikon} className="h-2 w-2" />
      </span>
      <span className="truncate">
        {course.kode ? `${course.kode} · ${course.nama}` : course.nama}
      </span>
    </span>
  );
}
