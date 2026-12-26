"use client";

import Link from "next/link";
import { useState } from "react";
import { Bell, Globe, HelpCircle, MessageSquareText, Palette, Type } from "lucide-react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { ExplanationStyleList } from "@/components/pengaturan/explanation-style-list";
import { applyTextSizePreference } from "@/components/providers/app-preferences-provider";
import { NotificationToggles, OptionGroupPanel } from "@/components/settings/preference-panels";
import { LANGUAGE_OPTIONS, TEXT_SIZE_OPTIONS, THEME_OPTIONS } from "@/components/settings/settings-data";
import { persistPreferencePatch } from "@/lib/profile/preference-sync";
import type { ExplanationMode } from "@/lib/stores/ruang-paham-store";
import { cn } from "@/lib/utils";
import type { UserPreferences } from "@/types/domain";

export type SettingsSection = "theme" | "textSize" | "language" | "notifications" | "chatStyle";

interface SettingsViewProps {
  userId: string;
  userEmail: string;
  displayName: string;
  initialPreferences: UserPreferences;
  initialChatStyle?: ExplanationMode;
  initialSection?: SettingsSection;
  initialReminderDays?: number;
}

export function SettingsView({
  userId,
  userEmail,
  displayName,
  initialPreferences,
  initialChatStyle,
  initialSection = "theme",
  initialReminderDays = 2,
}: SettingsViewProps) {
  const { setTheme } = useTheme();
  const [activeSection, setActiveSection] = useState<SettingsSection>(initialSection);
  const [preferences, setPreferences] = useState<UserPreferences>(initialPreferences);
  const [reminderDays, setReminderDays] = useState<number>(initialReminderDays);
  const [saving, setSaving] = useState(false);

  const commitPatch = async (patch: Record<string, unknown>, okMsg: string, errMsg: string, rollback: () => void) => {
    if (userId === "demo-user") return void toast.success("Preferensi diterapkan (mode demo).");
    setSaving(true);
    const ok = await persistPreferencePatch(userId, patch);
    setSaving(false);
    if (ok) return void toast.success(okMsg);
    rollback();
    toast.error(errMsg);
  };

  const persistPreferences = (nextPrefs: UserPreferences) => {
    const prev = preferences;
    setPreferences(nextPrefs);
    setTheme(nextPrefs.theme);
    applyTextSizePreference(nextPrefs.textSize);
    void commitPatch(
      nextPrefs as unknown as Record<string, unknown>,
      "Preferensi tersimpan.",
      "Gagal menyimpan preferensi. Pengaturan dikembalikan.",
      () => { setPreferences(prev); setTheme(prev.theme); applyTextSizePreference(prev.textSize); }
    );
  };

  const persistReminderDays = (days: number) => {
    const clamped = Math.min(7, Math.max(1, Math.trunc(days)));
    const prev = reminderDays;
    setReminderDays(clamped);
    void commitPatch(
      { ambangPengingatHari: clamped },
      `Ambang pengingat ${clamped} hari tersimpan.`,
      "Gagal menyimpan ambang pengingat.",
      () => setReminderDays(prev)
    );
  };

  const navItems: Array<{ id: SettingsSection; label: string; icon: typeof Palette }> = [
    { id: "theme", label: "Tema", icon: Palette },
    { id: "textSize", label: "Ukuran Teks", icon: Type },
    { id: "language", label: "Bahasa", icon: Globe },
    { id: "notifications", label: "Notifikasi", icon: Bell },
    { id: "chatStyle", label: "Gaya Penjelasan AI", icon: MessageSquareText },
  ];

  return (
    <WorkspaceShell userEmail={userEmail} displayName={displayName}>
      <main className="flex-1 overflow-y-auto px-4 py-5 sm:px-6 sm:py-6 md:px-8">
        <div className="ui-enter mx-auto max-w-4xl">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-[#111827] dark:text-foreground">
              Setelan &amp; Bantuan
            </h1>
            <p className="text-sm text-[#6b7280] dark:text-muted-foreground">
              Atur tampilan, gaya penjelasan AI, notifikasi, atau pusat bantuan
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="flex flex-col gap-2 rounded-2xl border border-[#e5e7eb] bg-white p-4 shadow-xs dark:border-border dark:bg-card">
              <p className="px-2 pb-1 text-xs font-semibold tracking-wider text-[#6b7280] uppercase">
                Preferensi
              </p>
              {navItems.map((item) => {
                const IconComp = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveSection(item.id)}
                    className={cn(
                      "flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-all duration-200 ease-out active:scale-[0.98]",
                      active
                        ? "bg-[#eff6ff] font-semibold text-[#2563eb] dark:bg-accent dark:text-accent-foreground"
                        : "text-[#4b5563] hover:bg-[#f3f4f6] dark:text-foreground dark:hover:bg-muted"
                    )}
                  >
                    <IconComp className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
              <div className="my-2 border-t border-[#e5e7eb] dark:border-border" />
              <p className="px-2 pb-1 text-xs font-semibold tracking-wider text-[#6b7280] uppercase">
                Bantuan
              </p>
              <Link
                href="/bantuan"
                className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-[#4b5563] transition hover:bg-[#f3f4f6] dark:text-foreground dark:hover:bg-muted"
              >
                <HelpCircle className="h-4 w-4 shrink-0" />
                <span>FAQ, Bug &amp; Feedback</span>
              </Link>
            </div>

            <div key={activeSection} className="ui-pop rounded-2xl border border-[#e5e7eb] bg-white p-6 shadow-xs md:col-span-2 dark:border-border dark:bg-card">
              {activeSection === "theme" && (
                <OptionGroupPanel
                  title="Pilih Tema"
                  options={THEME_OPTIONS}
                  selected={preferences.theme}
                  disabled={saving}
                  onSelect={(theme) => void persistPreferences({ ...preferences, theme })}
                />
              )}
              {activeSection === "textSize" && (
                <OptionGroupPanel
                  title="Ukuran Teks"
                  options={TEXT_SIZE_OPTIONS}
                  selected={preferences.textSize}
                  disabled={saving}
                  onSelect={(textSize) => void persistPreferences({ ...preferences, textSize })}
                />
              )}
              {activeSection === "language" && (
                <OptionGroupPanel
                  title="Bahasa Antarmuka"
                  options={LANGUAGE_OPTIONS}
                  selected={preferences.language}
                  disabled={saving}
                  onSelect={(language) => void persistPreferences({ ...preferences, language })}
                />
              )}
              {activeSection === "notifications" && (
                <NotificationToggles
                  preferences={preferences}
                  disabled={saving}
                  reminderDays={reminderDays}
                  onChangeReminderDays={persistReminderDays}
                  onToggleTaskReminder={() => void persistPreferences({ ...preferences, taskReminder: !preferences.taskReminder })}
                  onToggleStreak={() => void persistPreferences({ ...preferences, streakNotification: !preferences.streakNotification })}
                />
              )}
              {activeSection === "chatStyle" && (
                <div className="flex flex-col gap-3">
                  <h2 className="text-base font-bold text-[#111827] dark:text-foreground">
                    Gaya Penjelasan AI
                  </h2>
                  <ExplanationStyleList userId={userId} initialStyle={initialChatStyle} />
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </WorkspaceShell>
  );
}
