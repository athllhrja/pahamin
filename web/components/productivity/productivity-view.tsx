"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, BarChart3, CheckCircle2, Clock3, Target } from "lucide-react";
import type { SidebarDocumentItem } from "@/components/layout/app-sidebar";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import {
  computeProductivitySummary,
  type ProductivityPeriod,
} from "@/lib/productivity/stats";
import type { CourseItem, SemesterItem } from "@/lib/schemas/academic";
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
  initialDocuments: SidebarDocumentItem[];
}

export function ProductivityView({
  userEmail,
  displayName,
  initialTasks,
  initialSemesters,
  initialCourses,
  initialDocuments,
}: ProductivityViewProps) {
  const [period, setPeriod] = useState<ProductivityPeriod>("30d");
  const [semesterId, setSemesterId] = useState<string>("all");

  const allowedCourseIds = useMemo(() => {
    if (semesterId === "all") return null;
    return new Set(initialCourses.filter((c) => c.semesterId === semesterId).map((c) => c.id));
  }, [semesterId, initialCourses]);

  const summary = useMemo(
    () => computeProductivitySummary(initialTasks, { period, allowedCourseIds }),
    [initialTasks, period, allowedCourseIds]
  );

  const maxQuadrantCount = Math.max(
    1,
    ...summary.quadrantDistribution.map((q) => q.total)
  );

  return (
    <WorkspaceShell userEmail={userEmail} displayName={displayName} documents={initialDocuments}>
      <main className="flex-1 overflow-y-auto px-4 py-5 sm:px-6 sm:py-6 md:px-8">
        <div className="ui-enter mx-auto flex max-w-5xl flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-[#111827] dark:text-foreground">
                Rekap Produktivitas
              </h1>
              <p className="text-sm text-[#6b7280] dark:text-muted-foreground">
                Ketepatan tenggat (WIB), tugas aktif terlambat, dan distribusi Eisenhower
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {initialSemesters.length > 0 && (
                <select
                  aria-label="Filter periode semester"
                  value={semesterId}
                  onChange={(e) => setSemesterId(e.target.value)}
                  className="rounded-xl border border-[#e5e7eb] bg-white px-3 py-1.5 text-xs text-[#111827] dark:border-border dark:bg-card dark:text-foreground"
                >
                  <option value="all">Semua Semester</option>
                  {initialSemesters.map((s) => (
                    <option key={s.id} value={s.id}>{s.nama}</option>
                  ))}
                </select>
              )}
              <div role="group" aria-label="Rentang waktu rekap" className="inline-flex rounded-full bg-[#eef4ff] p-1 dark:bg-muted">
                {(
                  [
                    { key: "7d", label: "7 Hari" },
                    { key: "30d", label: "30 Hari" },
                    { key: "all", label: "Semua" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    aria-pressed={period === opt.key}
                    onClick={() => setPeriod(opt.key)}
                    className={cn(
                      "cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition",
                      period === opt.key
                        ? "bg-white text-[#2563eb] shadow-2xs dark:bg-card"
                        : "text-[#4b5563] dark:text-muted-foreground"
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-[#e5e7eb] bg-white p-5 shadow-xs dark:border-border dark:bg-card">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4" />
                <span>Selesai Tepat Waktu</span>
              </div>
              <p className="mt-2 text-3xl font-bold text-[#111827] tabular-nums dark:text-foreground">
                {summary.completedOnTime}
              </p>
            </div>
            <div className="rounded-2xl border border-[#e5e7eb] bg-white p-5 shadow-xs dark:border-border dark:bg-card">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-700 dark:text-amber-300">
                <Clock3 className="h-4 w-4" />
                <span>Selesai Terlambat</span>
              </div>
              <p className="mt-2 text-3xl font-bold text-[#111827] tabular-nums dark:text-foreground">
                {summary.completedLate}
              </p>
            </div>
            <div className="rounded-2xl border border-[#e5e7eb] bg-white p-5 shadow-xs dark:border-border dark:bg-card">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#2563eb]">
                <Target className="h-4 w-4" />
                <span>Rasio Tepat Waktu</span>
              </div>
              <p className="mt-2 text-3xl font-bold text-[#2563eb] tabular-nums">
                {summary.onTimePercentage}%
              </p>
            </div>
            <div className="rounded-2xl border border-[#e5e7eb] bg-white p-5 shadow-xs dark:border-border dark:bg-card">
              <div className="flex items-center gap-2 text-xs font-semibold text-red-700 dark:text-red-300">
                <AlertTriangle className="h-4 w-4" />
                <span>Aktif Terlambat Saat Ini</span>
              </div>
              <p className="mt-2 text-3xl font-bold text-red-600 tabular-nums">
                {summary.activeOverdue}
              </p>
            </div>
          </div>

          <section className="rounded-2xl border border-[#e5e7eb] bg-white p-5 shadow-xs dark:border-border dark:bg-card">
            <div className="mb-4 flex items-center gap-2 border-b border-[#f3f4f6] pb-3 dark:border-border">
              <BarChart3 className="h-4 w-4 text-[#2563eb]" />
              <h2 className="text-sm font-bold text-[#111827] dark:text-foreground">
                Distribusi Kuadran Eisenhower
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
        </div>
      </main>
    </WorkspaceShell>
  );
}
