"use client";

import { AlertTriangle, CalendarClock } from "lucide-react";
import { useLanguage } from "@/components/providers/app-preferences-provider";
import { getTranslation } from "@/lib/i18n/translations";
import type { CourseItem } from "@/lib/schemas/academic";
import type { WeeklyWorkloadSummary } from "@/lib/schemas/calendar";
import type { QuadrantKey } from "@/lib/schemas/matrix";

const SHORT_QUADRANT: Record<QuadrantKey, string> = {
  DO: "Do",
  DECIDE: "Decide",
  DELEGATE: "Delegate",
  DELETE: "Delete",
};

function formatDuration(minutes: number): string {
  if (minutes <= 0) return "";
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins} menit`;
  return mins === 0 ? `${hrs} jam` : `${hrs} jam ${mins} mnt`;
}

function formatBucketSummary(taskCount: number, totalMinutes: number): string {
  const duration = formatDuration(totalMinutes);
  return duration ? `${taskCount} tugas (${duration})` : `${taskCount} tugas`;
}

interface WeeklyWorkloadCardProps {
  summary: WeeklyWorkloadSummary;
  courseMap: Map<string, CourseItem>;
}

export function WeeklyWorkloadCard({ summary, courseMap }: WeeklyWorkloadCardProps) {
  const { language } = useLanguage();
  const dict = getTranslation(language);
  return (
    <section className="rounded-2xl border border-[#e5e7eb] bg-white p-5 shadow-xs dark:border-border dark:bg-card">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#f3f4f6] pb-3 dark:border-border">
        <div className="flex items-center gap-2">
          <CalendarClock className="h-4 w-4 text-[#2563eb]" />
          <h2 className="text-sm font-bold text-[#111827] dark:text-foreground">
            {dict.productivity.weeklyTitle}
          </h2>
        </div>
        <span className="text-xs text-[#6b7280] tabular-nums dark:text-muted-foreground">
          {summary.startIso} s/d {summary.endIso} (WIB)
        </span>
      </div>

      {(summary.overloadWarning || summary.nearExamWarning) && (
        <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-semibold">
              {summary.overloadWarning
                ? "Beban Minggu Ini Padat"
                : "Mendekati Jadwal Ujian (UTS/UAS)"}
            </p>
            <p className="mt-0.5 text-[11px]">
              Terdapat {summary.activeTasksInWindow} tugas aktif
              {summary.totalEstimatedMinutes > 0 ? ` (${formatDuration(summary.totalEstimatedMinutes)})` : ""}
              {summary.nearExamWarning ? " bersamaan dengan jadwal ujian dalam 7 hari ke depan." : "."}
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl bg-[#f8fafc] p-3 dark:bg-background">
          <p className="text-[11px] font-medium text-[#6b7280]">Tugas Aktif 7 Hari</p>
          <p className="mt-1 text-xl font-bold text-[#111827] tabular-nums dark:text-foreground">
            {summary.activeTasksInWindow}
          </p>
        </div>
        <div className="rounded-xl bg-[#f8fafc] p-3 dark:bg-background">
          <p className="text-[11px] font-medium text-[#6b7280]">Total Estimasi Durasi</p>
          {summary.totalEstimatedMinutes > 0 ? (
            <p className="mt-1 text-xl font-bold text-[#2563eb] tabular-nums">
              {formatDuration(summary.totalEstimatedMinutes)}
            </p>
          ) : (
            <div className="mt-1">
              <p className="text-base font-bold text-[#6b7280] dark:text-muted-foreground">Belum diisi</p>
              <p className="text-[11px] text-[#9ca3af] dark:text-muted-foreground">Opsional · atur di Edit Tugas</p>
            </div>
          )}
        </div>
        <div className="rounded-xl bg-[#f8fafc] p-3 dark:bg-background">
          <p className="text-[11px] font-medium text-[#6b7280]">Belum Ada Estimasi</p>
          <p className="mt-1 text-xl font-bold text-[#111827] tabular-nums dark:text-foreground">
            {summary.unestimatedTaskCount}
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <p className="mb-2 text-xs font-semibold text-[#374151] dark:text-foreground">Beban per Kuadran</p>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(summary.byQuadrant) as QuadrantKey[]).map((key) => {
              const bucket = summary.byQuadrant[key];
              return (
                <span key={key} className="rounded-lg border border-[#e5e7eb] px-2.5 py-1 text-xs dark:border-border">
                  <strong>{SHORT_QUADRANT[key]}</strong>: {formatBucketSummary(bucket.taskCount, bucket.totalMinutes)}
                </span>
              );
            })}
          </div>
        </div>
        <div>
          <p className="mb-2 text-xs font-semibold text-[#374151] dark:text-foreground">Beban per Mata Kuliah</p>
          {summary.byCourse.length === 0 ? (
            <p className="text-xs text-[#6b7280]">Tidak ada tugas aktif dalam 7 hari ke depan.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {summary.byCourse.map((bucket) => (
                <span key={bucket.key} className="rounded-lg bg-[#eff6ff] px-2.5 py-1 text-xs text-[#1e40af] dark:bg-blue-950/60 dark:text-blue-200">
                  {bucket.key === "none" ? "Umum" : (courseMap.get(bucket.key)?.nama ?? "Matkul")}: {formatBucketSummary(bucket.taskCount, bucket.totalMinutes)}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
