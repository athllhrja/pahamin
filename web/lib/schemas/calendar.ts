import { z } from "zod";

type QuadrantKey = "DO" | "DECIDE" | "DELEGATE" | "DELETE";

export interface CalendarTaskSummaryInput {
  id: string;
  mendesak: boolean;
  penting: boolean;
  selesai: boolean;
  status?: string;
  tenggat?: string | null;
  estimasiMenit?: number | null;
  matkulId?: string | null;
}

function getNormalizedTaskStatus(task: Pick<CalendarTaskSummaryInput, "status" | "selesai">): string {
  if (task.status === "TODO" || task.status === "IN_PROGRESS" || task.status === "DONE" || task.status === "ARCHIVED") {
    return task.status;
  }
  return task.selesai ? "DONE" : "TODO";
}

function getTaskQuadrant(task: Pick<CalendarTaskSummaryInput, "mendesak" | "penting">): QuadrantKey {
  if (task.penting && task.mendesak) return "DO";
  if (task.penting && !task.mendesak) return "DECIDE";
  if (!task.penting && task.mendesak) return "DELEGATE";
  return "DELETE";
}

export const AGENDA_KINDS = [
  { key: "kuliah", label: "Kuliah" },
  { key: "uts", label: "UTS" },
  { key: "uas", label: "UAS" },
  { key: "kegiatan", label: "Kegiatan Akademik" },
] as const;

export type AgendaKind = (typeof AGENDA_KINDS)[number]["key"];

export interface AgendaItem {
  id: string;
  matkulId: string | null;
  judul: string;
  jenis: AgendaKind;
  mulaiPada: string;
  selesaiPada: string;
}

export const agendaSchema = z
  .object({
    judul: z
      .string()
      .trim()
      .min(1, "Judul agenda wajib diisi.")
      .max(150, "Judul agenda maksimal 150 karakter."),
    jenis: z.enum(["kuliah", "uts", "uas", "kegiatan"]),
    matkulId: z
      .string()
      .trim()
      .nullable()
      .transform((val) => (val && val.length > 0 ? val : null))
      .refine((val) => val === null || z.string().uuid().safeParse(val).success, "Mata kuliah tidak valid."),
    mulaiPada: z
      .string()
      .trim()
      .refine((val) => !Number.isNaN(new Date(val).getTime()), "Waktu mulai tidak valid."),
    selesaiPada: z
      .string()
      .trim()
      .refine((val) => !Number.isNaN(new Date(val).getTime()), "Waktu selesai tidak valid."),
  })
  .refine((data) => new Date(data.selesaiPada).getTime() >= new Date(data.mulaiPada).getTime(), {
    path: ["selesaiPada"],
    message: "Waktu selesai harus sama dengan atau setelah waktu mulai.",
  });

export type AgendaInput = z.infer<typeof agendaSchema>;

const JAKARTA_UTC_OFFSET_MS = 7 * 60 * 60 * 1000;

function padTwoDigits(value: number): string {
  return value < 10 ? `0${value}` : String(value);
}

export function toJakartaIsoDate(value: string | Date): string | null {
  const timestamp = value instanceof Date ? value.getTime() : Date.parse(value);
  if (Number.isNaN(timestamp)) {
    return null;
  }
  const jakartaDate = new Date(timestamp + JAKARTA_UTC_OFFSET_MS);
  const year = String(jakartaDate.getUTCFullYear()).padStart(4, "0");
  const month = padTwoDigits(jakartaDate.getUTCMonth() + 1);
  const day = padTwoDigits(jakartaDate.getUTCDate());
  return `${year}-${month}-${day}`;
}

export function addDaysToIso(isoDate: string, deltaDays: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + deltaDays)).toISOString().slice(0, 10);
}

export function toJakartaDateTimeInput(value: string): string {
  const timestamp = Date.parse(value);
  if (Number.isNaN(timestamp)) {
    return `${value.slice(0, 10)}T08:00`;
  }
  const jakartaDate = new Date(timestamp + JAKARTA_UTC_OFFSET_MS);
  const year = String(jakartaDate.getUTCFullYear()).padStart(4, "0");
  const month = padTwoDigits(jakartaDate.getUTCMonth() + 1);
  const day = padTwoDigits(jakartaDate.getUTCDate());
  const hours = padTwoDigits(jakartaDate.getUTCHours());
  const minutes = padTwoDigits(jakartaDate.getUTCMinutes());
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

export function toJakartaOffsetIso(localVal: string): string {
  const cleaned = localVal.trim();
  if (/[zZ]|[+-]\d{2}:\d{2}$/.test(cleaned)) {
    return cleaned;
  }
  return cleaned.length === 16 ? `${cleaned}:00+07:00` : `${cleaned}+07:00`;
}

export interface DayWorkloadWarning {
  date: string;
  activeTaskCount: number;
  examCount: number;
  dense: boolean;
  examConflict: boolean;
  label: string;
}

export function detectCalendarWorkloadWarnings(params: {
  tasks: CalendarTaskSummaryInput[];
  agendas: AgendaItem[];
  taskThreshold?: number;
}): Map<string, DayWorkloadWarning> {
  const threshold = Math.max(2, params.taskThreshold ?? 3);
  const taskCounts = new Map<string, number>();
  for (const task of params.tasks) {
    const status = getNormalizedTaskStatus(task);
    if ((status !== "TODO" && status !== "IN_PROGRESS") || !task.tenggat) continue;
    taskCounts.set(task.tenggat, (taskCounts.get(task.tenggat) ?? 0) + 1);
  }

  const examDates = new Map<string, number>();
  for (const agenda of params.agendas) {
    if (agenda.jenis !== "uts" && agenda.jenis !== "uas") continue;
    const day = toJakartaIsoDate(agenda.mulaiPada);
    if (day) examDates.set(day, (examDates.get(day) ?? 0) + 1);
  }

  const nearExamDays = new Set<string>();
  for (const examDay of examDates.keys()) {
    nearExamDays.add(examDay);
    nearExamDays.add(addDaysToIso(examDay, -1));
    nearExamDays.add(addDaysToIso(examDay, -2));
  }

  const warnings = new Map<string, DayWorkloadWarning>();

  for (const [day, activeTaskCount] of taskCounts) {
    const examCount = examDates.get(day) ?? 0;
    const nearExam = nearExamDays.has(day);
    const dense = activeTaskCount >= threshold;
    const examConflict = activeTaskCount > 0 && nearExam;
    if (!dense && !examConflict) continue;

    warnings.set(day, {
      date: day,
      activeTaskCount,
      examCount,
      dense,
      examConflict,
      label:
        dense && examConflict
          ? `Padat & Dekat Ujian (${activeTaskCount} tugas)`
          : examConflict
            ? "Dekat Jadwal Ujian"
            : `Beban Padat (${activeTaskCount} tugas)`,
    });
  }

  return warnings;
}

export interface WeeklyWorkloadBucket {
  key: string;
  taskCount: number;
  totalMinutes: number;
}

export interface WeeklyWorkloadSummary {
  startIso: string;
  endIso: string;
  activeTasksInWindow: number;
  totalEstimatedMinutes: number;
  unestimatedTaskCount: number;
  nearExamWarning: boolean;
  overloadWarning: boolean;
  byQuadrant: Record<QuadrantKey, WeeklyWorkloadBucket>;
  byCourse: WeeklyWorkloadBucket[];
}

export function computeWeeklyWorkload(params: {
  tasks: CalendarTaskSummaryInput[];
  agendas: AgendaItem[];
  now?: Date;
  overloadMinutesThreshold?: number;
}): WeeklyWorkloadSummary {
  const startIso = toJakartaIsoDate(params.now ?? new Date()) ?? "2026-01-01";
  const endIso = addDaysToIso(startIso, 6);
  const overloadLimit = params.overloadMinutesThreshold ?? 1200;

  const byQuadrant: Record<QuadrantKey, WeeklyWorkloadBucket> = {
    DO: { key: "DO", taskCount: 0, totalMinutes: 0 },
    DECIDE: { key: "DECIDE", taskCount: 0, totalMinutes: 0 },
    DELEGATE: { key: "DELEGATE", taskCount: 0, totalMinutes: 0 },
    DELETE: { key: "DELETE", taskCount: 0, totalMinutes: 0 },
  };
  const byCourseMap = new Map<string, WeeklyWorkloadBucket>();
  let activeTasksInWindow = 0;
  let totalEstimatedMinutes = 0;
  let unestimatedTaskCount = 0;

  for (const task of params.tasks) {
    const status = getNormalizedTaskStatus(task);
    if (status !== "TODO" && status !== "IN_PROGRESS") continue;
    if (!task.tenggat || task.tenggat < startIso || task.tenggat > endIso) continue;

    activeTasksInWindow += 1;
    const mins = typeof task.estimasiMenit === "number" ? task.estimasiMenit : 0;
    if (mins > 0) {
      totalEstimatedMinutes += mins;
    } else {
      unestimatedTaskCount += 1;
    }

    const q = getTaskQuadrant(task);
    byQuadrant[q].taskCount += 1;
    byQuadrant[q].totalMinutes += mins;

    const courseKey = task.matkulId ?? "none";
    const prev = byCourseMap.get(courseKey) ?? { key: courseKey, taskCount: 0, totalMinutes: 0 };
    byCourseMap.set(courseKey, {
      key: courseKey,
      taskCount: prev.taskCount + 1,
      totalMinutes: prev.totalMinutes + mins,
    });
  }

  const nearExamWarning = params.agendas.some((agenda) => {
    if (agenda.jenis !== "uts" && agenda.jenis !== "uas") return false;
    const day = toJakartaIsoDate(agenda.mulaiPada);
    return Boolean(day && day >= startIso && day <= endIso);
  });

  return {
    startIso,
    endIso,
    activeTasksInWindow,
    totalEstimatedMinutes,
    unestimatedTaskCount,
    nearExamWarning,
    overloadWarning: totalEstimatedMinutes >= overloadLimit || (nearExamWarning && activeTasksInWindow >= 3),
    byQuadrant,
    byCourse: Array.from(byCourseMap.values()).sort((a, b) => b.totalMinutes - a.totalMinutes || b.taskCount - a.taskCount),
  };
}
