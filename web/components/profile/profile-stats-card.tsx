"use client";

import { Flame, LogOut, TrendingUp } from "lucide-react";

interface ProfileStatsCardProps {
  filesUploaded: number;
  tasksCompleted: number;
  streakCount: number;
  onLogout: () => void;
}

export function ProfileStatsCard({
  filesUploaded,
  tasksCompleted,
  streakCount,
  onLogout,
}: ProfileStatsCardProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-2xl border border-[#e5e7eb] bg-white p-6 shadow-xs dark:border-border dark:bg-card">
        <div className="mb-4 flex items-center gap-2 text-sm font-bold text-[#111827] dark:text-foreground">
          <TrendingUp className="h-4 w-4 text-[#2563eb]" />
          <span>Aktivitas Belajar</span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-[#eff6ff] p-4 text-center dark:bg-accent">
            <div className="text-2xl font-bold text-[#2563eb]">{filesUploaded}</div>
            <div className="mt-1 text-[11px] text-[#6b7280] dark:text-muted-foreground">File diunggah</div>
          </div>
          <div className="rounded-2xl bg-[#eff6ff] p-4 text-center dark:bg-accent">
            <div className="text-2xl font-bold text-[#2563eb]">{tasksCompleted}</div>
            <div className="mt-1 text-[11px] text-[#6b7280] dark:text-muted-foreground">Tugas dikerjakan</div>
          </div>
        </div>
        <div className="mt-4 flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-3.5 dark:border-amber-900/40 dark:bg-amber-950/30">
          <Flame className="h-6 w-6 shrink-0 text-amber-500" />
          <div>
            <p className="text-xs font-bold text-amber-900 dark:text-amber-300">{streakCount} streak belajar!</p>
            <p className="text-[11px] text-amber-700 dark:text-amber-400">Pertahankan ritme belajarmu hari ini</p>
          </div>
        </div>
      </div>
      <button
        type="button"
        onClick={onLogout}
        className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-red-200 bg-white px-4 py-3 text-xs font-semibold text-red-600 transition hover:bg-red-50 dark:border-red-900/40 dark:bg-card dark:hover:bg-red-950/30"
      >
        <LogOut className="h-4 w-4" />
        <span>Keluar dari Akun</span>
      </button>
    </div>
  );
}
