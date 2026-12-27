"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, BarChart3, CheckCircle2, Clock3, Target } from "lucide-react";
import type { SidebarDocumentItem } from "@/components/layout/app-sidebar";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { WeeklyWorkloadCard } from "@/components/productivity/weekly-workload-card";
import { SmoothSelect } from "@/components/ui/smooth-select";
import { useLanguage } from "@/components/providers/app-preferences-provider";
import { getTranslation } from "@/lib/i18n/translations";
import {
  computeProductivitySummary,
  type ProductivityPeriod,
} from "@/lib/productivity/stats";
import type { CourseItem, SemesterItem } from "@/lib/schemas/academic";
import { computeWeeklyWorkload, type AgendaItem } from "@/lib/schemas/calendar";
import type { MatrixTaskItem, QuadrantKey } from "@/lib/schemas/matrix";
import { cn } from "@/lib/utils";

const QUADRANT_LABELS: Record<QuadrantKey, string> = {
  DO: "Do (Mendesak & Penting)",
  DECIDE: "Decide (Penting, Jadwalkan)",
  DELEGATE: "Delegate (Mendesak)",
  DELETE: "Delete (Lainnya)",
};

interface ProductivityViewProps {
  userEmail: string;
  displayName: string;
  initialTasks: MatrixTaskItem[];
  initialSemesters: SemesterItem[];
  initialCourses: CourseItem[];
  initialAgendas?: AgendaItem[];
  initialDocuments: SidebarDocumentItem[];
}

export function ProductivityView({
  userEmail,
  displayName,
  initialTasks,
  initialSemesters,
  initialCourses,
  initialAgendas = [],
  initialDocuments,
}: ProductivityViewProps) {
  const { language } = useLanguage();
  const dict = getTranslation(language);
  const [period, setPeriod] = useState<ProductivityPeriod>("30d");
  const [semesterId, setSemesterId] = useState<string>("all");

  const allowedCourseIds = useMemo(() => {
    if (semesterId === "all") return null;
    return new Set(initialCourses.filter((c) => c.semesterId === semesterId).map((c) => c.id));
  }, [semesterId, initialCourses]);

  const courseMap = useMemo(() => new Map(initialCourses.map((c) => [c.id, c])), [initialCourses]);
  const summary = useMemo(
    () => computeProductivitySummary(initialTasks, { period, allowedCourseIds }),
    [initialTasks, period, allowedCourseIds]
  );
  const weeklySummary = useMemo(
    () =>
      computeWeeklyWorkload({
        tasks: allowedCourseIds
          ? initialTasks.filter((t) => Boolean(t.matkulId && allowedCourseIds.has(t.matkulId)))
          : initialTasks,
        agendas: initialAgendas,
      }),
    [initialTasks, initialAgendas, allowedCourseIds]
  );

  const maxQuadrantCount = Math.max(
    1,
    ...summary.quadrantDistribution.map((q) => q.total)
  );
  const statCards = [
    { label: dict.productivity.onTime, value: summary.completedOnTime, icon: CheckCircle2, labelClass: "text-emerald-700 dark:text-emerald-300", valClass: "text-[#111827] dark:text-foreground" },
    { label: dict.productivity.late, value: summary.completedLate, icon: Clock3, labelClass: "text-amber-700 dark:text-amber-300", valClass: "text-[#111827] dark:text-foreground" },
    { label: dict.productivity.onTimeRatio, value: `${summary.onTimePercentage}%`, icon: Target, labelClass: "text-[#2563eb]", valClass: "text-[#2563eb]" },
    { label: dict.productivity.activeOverdue, value: summary.activeOverdue, icon: AlertTriangle, labelClass: "text-red-700 dark:text-red-300", valClass: "text-red-600" },
  ];

  return (
    <WorkspaceShell userEmail={userEmail} displayName={displayName} documents={initialDocuments}>
      <main className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6 sm:py-6 md:px-8">
        <div className="ui-enter mx-auto flex max-w-5xl flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-[#111827] dark:text-foreground">
                {dict.productivity.title}
              </h1>
              <p className="text-sm text-[#6b7280] dark:text-muted-foreground">
                {dict.productivity.subtitle}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {initialSemesters.length > 0 && (
                <SmoothSelect
                  ariaLabel="Filter periode semester"
                  value={semesterId}
                  onValueChange={setSemesterId}
                  className="w-auto min-w-[160px] bg-white px-3 py-1.5 text-xs font-normal"
                  options={[
                    { value: "all", label: "Semua Semester" },
                    ...initialSemesters.map((s) => ({ value: s.id, label: s.nama })),
                  ]}
                />
              )}
              <div role="group" aria-label="Rentang waktu rekap" className="inline-flex rounded-full bg-[#eef4ff] p-1 dark:bg-muted">
                {([{ key: "7d", label: "7 Hari" }, { key: "30d", label: "30 Hari" }, { key: "all", label: dict.common.all }] as const).map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    aria-pressed={period === opt.key}
                    onClick={() => setPeriod(opt.key)}
                    className={cn(
                      "cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition",
                      period === opt.key ? "bg-white text-[#2563eb] shadow-2xs dark:bg-card" : "text-[#4b5563] dark:text-muted-foreground"
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {statCards.map((card) => {
              const Icon = card.icon;
              return (
                <div key={card.label} className="rounded-2xl border border-[#e5e7eb] bg-white p-5 shadow-xs dark:border-border dark:bg-card">
                  <div className={cn("flex items-center gap-2 text-xs font-semibold", card.labelClass)}>
                    <Icon className="h-4 w-4" />
                    <span>{card.label}</span>
                  </div>
                  <p className={cn("mt-2 text-3xl font-bold tabular-nums", card.valClass)}>{card.value}</p>
                </div>
              );
            })}
          </div>

          <section className="rounded-2xl border border-[#e5e7eb] bg-white p-5 shadow-xs dark:border-border dark:bg-card">
            <div className="mb-4 flex items-center gap-2 border-b border-[#f3f4f6] pb-3 dark:border-border">
              <BarChart3 className="h-4 w-4 text-[#2563eb]" />
              <h2 className="text-sm font-bold text-[#111827] dark:text-foreground">
                {dict.productivity.quadrantDist}
              </h2>
            </div>
            <div className="flex flex-col gap-3">
              {summary.quadrantDistribution.map((row) => (
                <div key={row.key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#111827] dark:text-foreground">
                      {QUADRANT_LABELS[row.key]}
                    </span>
                    <span className="text-[#6b7280] tabular-nums dark:text-muted-foreground">
                      {row.active} aktif · {row.completed} selesai
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#f3f4f6] dark:bg-muted">
                    <div
                      className="h-full rounded-full bg-[#2563eb] transition-all duration-300"
                      style={{ width: `${Math.round((row.total / maxQuadrantCount) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <WeeklyWorkloadCard summary={weeklySummary} courseMap={courseMap} />
        </div>
      </main>
    </WorkspaceShell>
  );
}
