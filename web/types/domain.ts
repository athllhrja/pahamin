export type QuadrantKey = "DO" | "DECIDE" | "DELEGATE" | "DELETE";

export interface MatrixTaskItem {
  id: string;
  judul: string;
  mendesak: boolean;
  penting: boolean;
  selesai: boolean;
  posisi?: number;
  tenggat?: string | null;
  diperbaruiPada?: string | null;
}

export interface ProfileData {
  fullName: string;
  username: string;
  email: string;
  phone: string;
  bio: string;
  institution: string;
  major: string;
  semester: string;
  city: string;
  filesUploaded: number;
  tasksCompleted: number;
  chatQuestionsCount?: number;
  streakCount: number;
}

export type ThemePreference = "light" | "dark" | "system";
export type TextSizePreference = "small" | "normal" | "large";
export type LanguagePreference = "id" | "en";

export interface UserPreferences {
  theme: ThemePreference;
  textSize: TextSizePreference;
  language: LanguagePreference;
  taskReminder: boolean;
  streakNotification: boolean;
}

export type FeedbackType = "bug" | "feedback";

export interface FeedbackEntry {
  umpan_balik_id: string;
  jenis: FeedbackType;
  isi: string;
  dibuat_pada: string;
}
