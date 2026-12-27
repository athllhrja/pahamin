import type { QuadrantKey } from "@/lib/schemas/matrix";

export interface TaskSuggestion {
  quadrant: QuadrantKey;
  reason: string;
  suggestedDeadline: string | null;
}

const URGENT_KEYWORDS = [
  "hari ini",
  "besok",
  "deadline",
  "segera",
  "mendesak",
  "urgent",
  "kumpul",
  "presentasi",
  "ujian",
  "kuis",
];

const IMPORTANT_KEYWORDS = [
  "skripsi",
  "tugas akhir",
  "laporan",
  "praktikum",
  "ujian",
  "kuis",
  "beasiswa",
  "proyek",
  "project",
  "belajar",
  "revisi",
  "makalah",
  "kuliah",
  "penting",
  "riset",
];

const DELEGATE_KEYWORDS = [
  "titip",
  "minta tolong",
  "delegasi",
  "koordinasi",
  "kirim ke",
  "rekap",
  "fotokopi",
  "cetak",
  "admin",
];

const DELETE_KEYWORDS = [
  "scroll",
  "sosmed",
  "sosial media",
  "game",
  "nonton",
  "rapikan",
  "opsional",
  "santai",
];

const MONTH_MAP: Record<string, number> = {
  jan: 1,
  januari: 1,
  january: 1,
  feb: 2,
  februari: 2,
  february: 2,
  mar: 3,
  maret: 3,
  march: 3,
  apr: 4,
  april: 4,
  mei: 5,
  may: 5,
  jun: 6,
  juni: 6,
  june: 6,
  jul: 7,
  juli: 7,
  july: 7,
  agu: 8,
  agt: 8,
  agustus: 8,
  aug: 8,
  august: 8,
  sep: 9,
  sept: 9,
  september: 9,
  okt: 10,
  oktober: 10,
  oct: 10,
  october: 10,
  nov: 11,
  november: 11,
  des: 12,
  desember: 12,
  dec: 12,
  december: 12,
};

const NON_DATE_PREFIX_PATTERN =
  /\b(?:bab|pasal|jam|pukul|nomor|no|hal|halaman|modul|sesi|part|bagian|pertemuan|minggu ke)\s+\d{1,2}\b/gi;

const EXPLICIT_DATE_PATTERN =
  /\b(\d{1,2})\s+(jan(?:uari|uary)?|feb(?:ruari|ruary)?|mar(?:et|ch)?|apr(?:il)?|mei|may|jun(?:i|e)?|jul(?:i|y)?|agu(?:stus)?|agt|aug(?:ust)?|sep(?:t(?:ember)?)?|okt(?:ober)?|oct(?:ober)?|nov(?:ember)?|des(?:ember)?|dec(?:ember)?)(?:\s+(\d{4}))?\b/i;

const STRICT_ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function formatLocalIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function isValidCalendarDate(
  year: number,
  month: number,
  day: number
): boolean {
  const candidate = new Date(year, month - 1, day);
  return (
    candidate.getFullYear() === year &&
    candidate.getMonth() === month - 1 &&
    candidate.getDate() === day
  );
}

export function parseLocalIsoDate(
  isoDate: string | null | undefined
): Date | null {
  if (!isoDate || !STRICT_ISO_DATE.test(isoDate)) {
    return null;
  }
  const [yearStr, monthStr, dayStr] = isoDate.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  if (!isValidCalendarDate(year, month, day)) {
    return null;
  }
  return new Date(year, month - 1, day);
}

export function getJakartaTodayIso(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function isPastDeadlineDate(
  isoDate: string | null | undefined,
  now: Date = new Date()
): boolean {
  if (!isoDate) {
    return false;
  }
  const parsed = parseLocalIsoDate(isoDate.trim());
  if (!parsed) {
    return false;
  }
  return isoDate.trim() < getJakartaTodayIso(now);
}

export function validateTaskDeadline(
  isoDate: string | null | undefined,
  options: { allowPast?: boolean; now?: Date } = {}
):
  | { ok: true; deadline: string | null; isPast: boolean }
  | { ok: false; reason: "invalid_format" | "past_date"; message: string } {
  const trimmed = isoDate?.trim() ?? "";
  if (!trimmed) {
    return { ok: true, deadline: null, isPast: false };
  }
  if (!parseLocalIsoDate(trimmed)) {
    return {
      ok: false,
      reason: "invalid_format",
      message: "Tanggal tenggat tidak valid secara kalender.",
    };
  }
  const isPast = trimmed < getJakartaTodayIso(options.now);
  if (isPast && !options.allowPast) {
    return {
      ok: false,
      reason: "past_date",
      message: "Tanggal tenggat sudah lewat. Konfirmasi untuk mencatat sebagai tugas retrospektif.",
    };
  }
  return { ok: true, deadline: trimmed, isPast };
}

export function detectDeadlineFromText(
  text: string,
  baseDate: Date = new Date()
): string | null {
  const sanitized = text.replace(NON_DATE_PREFIX_PATTERN, " ");
  const lower = sanitized.toLowerCase();

  if (/\bhari ini\b|\btoday\b/.test(lower)) {
    return formatLocalIsoDate(baseDate);
  }
  if (/\bbesok\b|\btomorrow\b/.test(lower)) {
    const next = new Date(baseDate);
    next.setDate(next.getDate() + 1);
    return formatLocalIsoDate(next);
  }
  if (/\blusa\b/.test(lower)) {
    const next = new Date(baseDate);
    next.setDate(next.getDate() + 2);
    return formatLocalIsoDate(next);
  }
  if (/\bminggu depan\b/.test(lower)) {
    const next = new Date(baseDate);
    next.setDate(next.getDate() + 7);
    return formatLocalIsoDate(next);
  }

  const explicitMatch = sanitized.match(EXPLICIT_DATE_PATTERN);
  if (explicitMatch) {
    const day = Number(explicitMatch[1]);
    const monthKey = explicitMatch[2].toLowerCase();
    const month = MONTH_MAP[monthKey];
    const explicitYear = explicitMatch[3] ? Number(explicitMatch[3]) : null;
    const year = explicitYear ?? baseDate.getFullYear();

    if (month && day >= 1 && day <= 31 && isValidCalendarDate(year, month, day)) {
      const candidate = new Date(year, month - 1, day);
      if (!explicitYear) {
        const today = new Date(
          baseDate.getFullYear(),
          baseDate.getMonth(),
          baseDate.getDate()
        );
        const diffDays = Math.round(
          (candidate.getTime() - today.getTime()) / (24 * 60 * 60 * 1000)
        );
        if (diffDays < -30) {
          candidate.setFullYear(year + 1);
        }
      }
      return formatLocalIsoDate(candidate);
    }
  }

  return null;
}

export function classifyTaskText(
  text: string,
  baseDate: Date = new Date()
): TaskSuggestion | null {
  const trimmed = text.trim();
  if (trimmed.length < 4) {
    return null;
  }

  const lower = trimmed.toLowerCase();
  const suggestedDeadline = detectDeadlineFromText(trimmed, baseDate);
  const isUrgent =
    Boolean(suggestedDeadline) ||
    URGENT_KEYWORDS.some((kw) => lower.includes(kw));
  const isImportant = IMPORTANT_KEYWORDS.some((kw) => lower.includes(kw));
  const isDelegate = DELEGATE_KEYWORDS.some((kw) => lower.includes(kw));
  const isDelete = DELETE_KEYWORDS.some((kw) => lower.includes(kw));

  if (isDelete && !isImportant && !isUrgent) {
    return {
      quadrant: "DELETE",
      reason: "Prioritas rendah / opsional",
      suggestedDeadline,
    };
  }
  if (isDelegate && !isImportant) {
    return {
      quadrant: "DELEGATE",
      reason: "Bisa didelegasikan",
      suggestedDeadline,
    };
  }
  if (isUrgent && isImportant) {
    return {
      quadrant: "DO",
      reason: "Mendesak & penting",
      suggestedDeadline,
    };
  }
  if (isUrgent) {
    return {
      quadrant: "DO",
      reason: "Tenggat dekat",
      suggestedDeadline,
    };
  }
  if (isImportant) {
    return {
      quadrant: "DECIDE",
      reason: "Penting, jadwalkan",
      suggestedDeadline,
    };
  }
  return null;
}

export interface DeadlineBadgeInfo {
  label: string;
  tone: "overdue" | "today" | "tomorrow" | "upcoming";
}

export function formatDeadlineBadge(
  isoDate: string | null | undefined,
  baseDate: Date = new Date()
): DeadlineBadgeInfo | null {
  if (!isoDate || !STRICT_ISO_DATE.test(isoDate)) {
    return null;
  }
  const [yearStr, monthStr, dayStr] = isoDate.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  if (!isValidCalendarDate(year, month, day)) {
    return null;
  }

  const target = new Date(year, month - 1, day);
  const today = new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate()
  );
  const diffDays = Math.round(
    (target.getTime() - today.getTime()) / (24 * 60 * 60 * 1000)
  );

  if (diffDays < 0) {
    return { label: "Terlambat", tone: "overdue" };
  }
  if (diffDays === 0) {
    return { label: "Hari ini", tone: "today" };
  }
  if (diffDays === 1) {
    return { label: "Besok", tone: "tomorrow" };
  }

  const formatted = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
  }).format(target);
  return { label: formatted, tone: "upcoming" };
}
