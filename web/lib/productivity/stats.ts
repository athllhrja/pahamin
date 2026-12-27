import {
  getNormalizedTaskStatus,
  getTaskQuadrant,
  type MatrixTaskItem,
  type QuadrantKey,
} from "@/lib/schemas/matrix";
import { getJakartaTodayIso, parseLocalIsoDate } from "@/lib/tasks/classify-task";

export type ProductivityPeriod = "7d" | "30d" | "all";

export interface QuadrantBreakdown {
  key: QuadrantKey;
  total: number;
  active: number;
  completed: number;
}

export interface ProductivitySummary {
  period: ProductivityPeriod;
  todayWib: string;
  completedTotal: number;
  completedOnTime: number;
  completedLate: number;
  onTimePercentage: number;
  activeOverdue: number;
  quadrantDistribution: QuadrantBreakdown[];
}

export function getJakartaIsoDateFromTimestamp(
  timestamp: string | null | undefined
): string | null {
  if (!timestamp) {
    return null;
  }
  const parsed = new Date(timestamp);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return getJakartaTodayIso(parsed);
}

function getCutoffIsoDate(todayWib: string, daysBack: number): string {
  const base = parseLocalIsoDate(todayWib) ?? new Date();
  const cutoff = new Date(base.getFullYear(), base.getMonth(), base.getDate() - daysBack);
  const year = cutoff.getFullYear();
  const month = String(cutoff.getMonth() + 1).padStart(2, "0");
  const day = String(cutoff.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function computeProductivitySummary(
  tasks: MatrixTaskItem[],
  options: {
    period?: ProductivityPeriod;
    allowedCourseIds?: Set<string> | null;
    now?: Date;
  } = {}
): ProductivitySummary {
  const period = options.period ?? "30d";
  const todayWib = getJakartaTodayIso(options.now ?? new Date());
  const cutoff =
    period === "7d"
      ? getCutoffIsoDate(todayWib, 6)
      : period === "30d"
        ? getCutoffIsoDate(todayWib, 29)
        : null;

  const filteredTasks = options.allowedCourseIds
    ? tasks.filter(
        (t) => t.matkulId !== null && t.matkulId !== undefined && options.allowedCourseIds!.has(t.matkulId)
      )
    : tasks;

  let completedTotal = 0;
  let completedOnTime = 0;
  let completedLate = 0;
  let activeOverdue = 0;

  const breakdownMap: Record<QuadrantKey, QuadrantBreakdown> = {
    DO: { key: "DO", total: 0, active: 0, completed: 0 },
    DECIDE: { key: "DECIDE", total: 0, active: 0, completed: 0 },
    DELEGATE: { key: "DELEGATE", total: 0, active: 0, completed: 0 },
    DELETE: { key: "DELETE", total: 0, active: 0, completed: 0 },
  };

  for (const task of filteredTasks) {
    const status = getNormalizedTaskStatus(task);
    const quadrant = getTaskQuadrant(task);

    if (status === "TODO" || status === "IN_PROGRESS") {
      breakdownMap[quadrant].total += 1;
      breakdownMap[quadrant].active += 1;
      if (task.tenggat && task.tenggat < todayWib) {
        activeOverdue += 1;
      }
      continue;
    }

    if (status === "DONE" || task.selesai) {
      const doneWibDate =
        getJakartaIsoDateFromTimestamp(task.selesaiPada ?? task.diperbaruiPada) ?? todayWib;
      if (cutoff && doneWibDate < cutoff) {
        continue;
      }
      breakdownMap[quadrant].total += 1;
      breakdownMap[quadrant].completed += 1;
      completedTotal += 1;
      if (!task.tenggat || doneWibDate <= task.tenggat) {
        completedOnTime += 1;
      } else {
        completedLate += 1;
      }
    }
  }

  return {
    period,
    todayWib,
    completedTotal,
    completedOnTime,
    completedLate,
    onTimePercentage:
      completedTotal > 0 ? Math.round((completedOnTime / completedTotal) * 100) : 0,
    activeOverdue,
    quadrantDistribution: [
      breakdownMap.DO,
      breakdownMap.DECIDE,
      breakdownMap.DELEGATE,
      breakdownMap.DELETE,
    ],
  };
}
