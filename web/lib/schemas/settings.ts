import { z } from "zod";
import type { FeedbackType, UserPreferences } from "../../types/domain.ts";

export const DEFAULT_PREFERENCES: UserPreferences = {
  theme: "light",
  textSize: "normal",
  language: "id",
  taskReminder: true,
  streakNotification: true,
};

export const preferencesSchema = z.object({
  theme: z.enum(["light", "dark", "system"]),
  textSize: z.enum(["small", "normal", "large"]),
  language: z.enum(["id", "en"]),
  taskReminder: z.boolean(),
  streakNotification: z.boolean(),
});

export function parseUserPreferences(raw: unknown): UserPreferences {
  if (!raw || typeof raw !== "object") {
    return DEFAULT_PREFERENCES;
  }
  const obj = raw as Record<string, unknown>;
  const candidate = {
    theme: obj.theme ?? DEFAULT_PREFERENCES.theme,
    textSize: obj.textSize ?? DEFAULT_PREFERENCES.textSize,
    language: obj.language ?? DEFAULT_PREFERENCES.language,
    taskReminder: obj.taskReminder ?? DEFAULT_PREFERENCES.taskReminder,
    streakNotification:
      obj.streakNotification ?? DEFAULT_PREFERENCES.streakNotification,
  };
  const parsed = preferencesSchema.safeParse(candidate);
  return parsed.success ? parsed.data : DEFAULT_PREFERENCES;
}

export const feedbackSchema = z.object({
  jenis: z.enum(["bug", "feedback"]),
  isi: z
    .string()
    .trim()
    .min(5, "Pesan minimal 5 karakter.")
    .max(2000, "Pesan maksimal 2000 karakter."),
});

export type FeedbackFormInput = z.infer<typeof feedbackSchema>;
export type { FeedbackType };
