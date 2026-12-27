import { AlertCircle, Calendar, Trash2, Users } from "lucide-react";
import {
  getNormalizedTaskStatus,
  getTaskQuadrant,
  hasUnmetPrerequisite,
  type MatrixTaskItem,
  type QuadrantKey,
} from "@/lib/schemas/matrix";
import type { MatrixStatusFilter } from "@/lib/stores/matrix-store";

export interface QuadrantMeta {
  key: QuadrantKey;
  label: string;
  desc: string;
  badgeClass: string;
  iconClass: string;
  dropActiveClass: string;
  icon: typeof AlertCircle;
}

export const QUADRANT_CONFIG: QuadrantMeta[] = [
  {
    key: "DO",
    label: "Do",
    desc: "URGENT & IMPORTANT",
    badgeClass:
      "bg-[#fca5a5]/70 text-[#991b1b] dark:bg-red-950/70 dark:text-red-200",
    iconClass:
      "bg-[#fee2e2] text-[#dc2626] dark:bg-red-950/60 dark:text-red-300",
    dropActiveClass:
      "ring-2 ring-red-300 bg-red-50/30 dark:ring-red-700/70 dark:bg-red-950/25",
    icon: AlertCircle,
  },
  {
    key: "DECIDE",
    label: "Decide",
    desc: "IMPORTANT, NOT URGENT",
    badgeClass:
      "bg-[#93c5fd]/70 text-[#1e40af] dark:bg-blue-950/70 dark:text-blue-200",
    iconClass:
      "bg-[#dbeafe] text-[#2563eb] dark:bg-blue-950/60 dark:text-blue-300",
    dropActiveClass:
      "ring-2 ring-blue-300 bg-blue-50/30 dark:ring-blue-700/70 dark:bg-blue-950/25",
    icon: Calendar,
  },
  {
    key: "DELEGATE",
    label: "Delegate",
    desc: "URGENT, NOT IMPORTANT",
    badgeClass:
      "bg-[#fcd34d]/75 text-[#92400e] dark:bg-amber-950/70 dark:text-amber-200",
    iconClass:
      "bg-[#fef3c7] text-[#d97706] dark:bg-amber-950/60 dark:text-amber-300",
    dropActiveClass:
      "ring-2 ring-amber-300 bg-amber-50/30 dark:ring-amber-700/70 dark:bg-amber-950/25",
    icon: Users,
  },
  {
    key: "DELETE",
    label: "Delete",
    desc: "NEITHER",
    badgeClass:
      "bg-[#e5e7eb] text-[#4b5563] dark:bg-slate-800 dark:text-slate-300",
    iconClass:
      "bg-[#e5e7eb] text-[#6b7280] dark:bg-slate-800 dark:text-slate-300",
    dropActiveClass:
      "ring-2 ring-slate-300 bg-slate-50/50 dark:ring-slate-600 dark:bg-slate-800/40",
    icon: Trash2,
  },
];

export function groupMatrixTasksByQuadrant(
  tasks: MatrixTaskItem[],
  searchQuery: string,
  statusFilter: MatrixStatusFilter,
  courseFilter = "all"
): Record<QuadrantKey, MatrixTaskItem[]> {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const grouped: Record<QuadrantKey, MatrixTaskItem[]> = {
    DO: [],
    DECIDE: [],
    DELEGATE: [],
    DELETE: [],
  };

  for (const task of tasks) {
    const taskStatus = getNormalizedTaskStatus(task);
    if (statusFilter === "archived") {
      if (taskStatus !== "ARCHIVED") continue;
    } else {
      if (taskStatus === "ARCHIVED") continue;
      if (statusFilter === "active" && task.selesai) continue;
      if (statusFilter === "completed" && !task.selesai) continue;
    }
    if (courseFilter === "none" && task.matkulId) continue;
    if (
      courseFilter !== "all" &&
      courseFilter !== "none" &&
      task.matkulId !== courseFilter
    ) {
      continue;
    }
    if (normalizedQuery && !task.judul.toLowerCase().includes(normalizedQuery)) {
      continue;
    }
    grouped[getTaskQuadrant(task)].push(task);
  }

  for (const key of Object.keys(grouped) as QuadrantKey[]) {
    grouped[key].sort((a, b) => a.posisi - b.posisi);
  }

  return grouped;
}

export function buildBlockedByTitleMap(tasks: MatrixTaskItem[]): Map<string, string> {
  const map = new Map<string, string>();
  for (const task of tasks) {
    const check = hasUnmetPrerequisite(tasks, task.id);
    if (check.blocked && check.prerequisite) {
      map.set(task.id, check.prerequisite.judul);
    }
  }
  return map;
}
