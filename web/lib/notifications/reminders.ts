import {
  getNormalizedTaskStatus,
  type MatrixTaskItem,
} from "@/lib/schemas/matrix";
import { getJakartaTodayIso, parseLocalIsoDate } from "@/lib/utils/classify-task";
import type { UserPreferences } from "@/types/domain";

export const STREAK_NOTIFICATION_TARGET_ID =
  "00000000-0000-0000-0000-000000000000";

export type NotificationKind = "task_due" | "task_overdue" | "streak" | "system";

export interface ReminderCandidate {
  jenis: NotificationKind;
  targetId: string;
  tanggalPemicu: string;
  judul: string;
  pesan: string;
}

function diffCalendarDays(targetIso: string, todayIso: string): number | null {
  const target = parseLocalIsoDate(targetIso);
  const today = parseLocalIsoDate(todayIso);
  if (!target || !today) {
    return null;
  }
  return Math.round((target.getTime() - today.getTime()) / (24 * 60 * 60 * 1000));
}

export function buildReminderCandidates(params: {
  tasks: MatrixTaskItem[];
  preferences: Pick<UserPreferences, "taskReminder" | "streakNotification">;
  reminderDays: number;
  streakCount: number;
  hasAskedToday: boolean;
  now?: Date;
}): ReminderCandidate[] {
  const todayWib = getJakartaTodayIso(params.now ?? new Date());
  const threshold = Math.min(7, Math.max(1, Math.round(params.reminderDays || 2)));
  const candidates: ReminderCandidate[] = [];
  const seenKeys = new Set<string>();

  const pushUnique = (item: ReminderCandidate) => {
    const key = `${item.jenis}:${item.targetId}:${item.tanggalPemicu}`;
    if (!seenKeys.has(key)) {
      seenKeys.add(key);
      candidates.push(item);
    }
  };

  if (params.preferences.taskReminder) {
    for (const task of params.tasks) {
      const status = getNormalizedTaskStatus(task);
      if (status !== "TODO" && status !== "IN_PROGRESS") {
        continue;
      }
      if (!task.tenggat) {
        continue;
      }
      const diff = diffCalendarDays(task.tenggat, todayWib);
      if (diff === null) {
        continue;
      }
      if (diff < 0) {
        pushUnique({
          jenis: "task_overdue",
          targetId: task.id,
          tanggalPemicu: todayWib,
          judul: "Tugas Terlambat",
          pesan: `${task.judul} melewati tenggat (${task.tenggat}).`,
        });
      } else if (diff <= threshold) {
        const whenText =
          diff === 0 ? "hari ini" : diff === 1 ? "besok" : `${diff} hari lagi`;
        pushUnique({
          jenis: "task_due",
          targetId: task.id,
          tanggalPemicu: todayWib,
          judul: "Mendekati Tenggat",
          pesan: `${task.judul} jatuh tempo ${whenText}.`,
        });
      }
    }
  }

  if (
    params.preferences.streakNotification &&
    params.streakCount >= 1 &&
    !params.hasAskedToday
  ) {
    pushUnique({
      jenis: "streak",
      targetId: STREAK_NOTIFICATION_TARGET_ID,
      tanggalPemicu: todayWib,
      judul: "Jaga Streak Hari Ini",
      pesan: `Ajukan minimal 1 pertanyaan di Ruang Paham hari ini untuk menjaga streak ${params.streakCount} harimu.`,
    });
  }

  return candidates;
}
