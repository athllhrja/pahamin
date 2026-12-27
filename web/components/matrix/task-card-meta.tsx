"use client";

import Link from "next/link";
import { Archive, ArrowUpRight, CalendarClock, Clock3, FileText, Lock, Play, Repeat } from "lucide-react";
import { CourseBadge } from "@/components/academic/course-badge";
import type { CourseItem } from "@/lib/schemas/academic";
import type { RecurrenceRule, TaskStatus } from "@/lib/schemas/matrix";
import type { DeadlineBadgeInfo } from "@/lib/utils/classify-task";
import { cn } from "@/lib/utils";

const DEADLINE_TONE_CLASSES: Record<DeadlineBadgeInfo["tone"], string> = {
  overdue: "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300",
  today: "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
  tomorrow: "bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300",
  upcoming: "bg-slate-200/80 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
};

interface TaskCardMetaRowProps {
  taskId: string;
  status: TaskStatus;
  showDeadline: boolean;
  deadlineBadge: DeadlineBadgeInfo | null;
  canEscalate: boolean;
  course: CourseItem | null;
  linkedDocIds: string[];
  estimasiMenit?: number | null;
  aturanUlang?: RecurrenceRule | null;
  blockedByTitle?: string | null;
  onEscalateDo?: (taskId: string) => void;
}

export function TaskCardMetaRow({
  taskId,
  status,
  showDeadline,
  deadlineBadge,
  canEscalate,
  course,
  linkedDocIds,
  estimasiMenit = null,
  aturanUlang = null,
  blockedByTitle = null,
  onEscalateDo,
}: TaskCardMetaRowProps) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 pl-7">
      {status === "IN_PROGRESS" && (
        <span className="inline-flex items-center gap-1 rounded-full bg-[#eff6ff] px-2 py-0.5 text-[10px] font-semibold text-[#2563eb] dark:bg-accent">
          <Play className="h-2.5 w-2.5" />
          Sedang Dikerjakan
        </span>
      )}
      {status === "ARCHIVED" && (
        <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
          <Archive className="h-2.5 w-2.5" />
          Diarsipkan
        </span>
      )}
      {showDeadline && deadlineBadge && (
        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold",
            DEADLINE_TONE_CLASSES[deadlineBadge.tone]
          )}
        >
          <CalendarClock className="h-2.5 w-2.5" />
          <span>{deadlineBadge.label}</span>
        </span>
      )}
      {blockedByTitle && status !== "DONE" && status !== "ARCHIVED" && (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
          <Lock className="h-2.5 w-2.5" />
          <span className="max-w-[130px] truncate">Menunggu: {blockedByTitle}</span>
        </span>
      )}
      {estimasiMenit && (
        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-700 dark:bg-muted dark:text-muted-foreground">
          <Clock3 className="h-2.5 w-2.5" />
          <span>{estimasiMenit} mnt</span>
        </span>
      )}
      {aturanUlang && (
        <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-medium text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300">
          <Repeat className="h-2.5 w-2.5" />
          <span>{aturanUlang.frekuensi === "mingguan" ? "Mingguan" : "Bulanan"}</span>
        </span>
      )}
      {canEscalate && (
        <button
          type="button"
          onClick={() => onEscalateDo?.(taskId)}
          className="inline-flex cursor-pointer items-center gap-0.5 rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-[10px] font-semibold text-red-700 transition hover:bg-red-100 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
        >
          <ArrowUpRight className="h-2.5 w-2.5" />
          <span>Naikkan ke Do</span>
        </button>
      )}
      {course && <CourseBadge course={course} />}
      {linkedDocIds.length > 0 && (
        <Link
          href={`/ruang-paham?doc=${encodeURIComponent(linkedDocIds[0])}`}
          className="inline-flex items-center gap-1 rounded-full border border-[#dbeafe] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#2563eb] hover:bg-[#eff6ff] dark:border-border dark:bg-card"
        >
          <FileText className="h-2.5 w-2.5" />
          <span>{linkedDocIds.length} materi</span>
        </Link>
      )}
    </div>
  );
}
