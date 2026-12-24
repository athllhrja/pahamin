import { formatLocalIsoDate } from "@/lib/utils/classify-task";

export const WEEKDAY_LABELS = [
  "Sen",
  "Sel",
  "Rab",
  "Kam",
  "Jum",
  "Sab",
  "Min",
] as const;

export const MONTH_NAMES = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
] as const;

export const SHORT_MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
] as const;

export interface CalendarCell {
  iso: string;
  day: number;
  inCurrentMonth: boolean;
  isToday: boolean;
}

export function buildMonthCells(
  year: number,
  monthIndex: number,
  today: Date = new Date()
): CalendarCell[] {
  const todayIso = formatLocalIsoDate(today);
  const firstDay = new Date(year, monthIndex, 1);
  const mondayOffset = (firstDay.getDay() + 6) % 7;

  const cells: CalendarCell[] = [];
  for (let index = 0; index < 42; index += 1) {
    const cellDate = new Date(year, monthIndex, 1 - mondayOffset + index);
    const iso = formatLocalIsoDate(cellDate);
    cells.push({
      iso,
      day: cellDate.getDate(),
      inCurrentMonth: cellDate.getMonth() === monthIndex,
      isToday: iso === todayIso,
    });
  }
  return cells;
}

export const QUICK_DEADLINE_PRESETS = [
  { label: "Hari ini", offsetDays: 0 },
  { label: "Besok", offsetDays: 1 },
  { label: "+7 Hari", offsetDays: 7 },
] as const;

export function buildYearGrid(centerYear: number): number[] {
  const start = Math.floor(centerYear / 12) * 12;
  return Array.from({ length: 12 }, (_, index) => start + index);
}

export function addDaysIso(days: number, baseDate: Date = new Date()): string {
  const target = new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate() + days
  );
  return formatLocalIsoDate(target);
}
