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
  "jam ",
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

function formatLocalIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function detectDeadlineFromText(
  text: string,
  baseDate: Date = new Date()
): string | null {
  const lower = text.toLowerCase();
  if (lower.includes("hari ini") || lower.includes("today")) {
    return formatLocalIsoDate(baseDate);
  }
  if (lower.includes("besok") || lower.includes("tomorrow")) {
    const next = new Date(baseDate);
    next.setDate(next.getDate() + 1);
    return formatLocalIsoDate(next);
  }
  if (lower.includes("lusa")) {
    const next = new Date(baseDate);
    next.setDate(next.getDate() + 2);
    return formatLocalIsoDate(next);
  }
  if (lower.includes("minggu depan")) {
    const next = new Date(baseDate);
    next.setDate(next.getDate() + 7);
    return formatLocalIsoDate(next);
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
  const suggestedDeadline = detectDeadlineFromText(lower, baseDate);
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
  if (!isoDate) {
    return null;
  }
  const [yearStr, monthStr, dayStr] = isoDate.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  if (!year || !month || !day) {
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
