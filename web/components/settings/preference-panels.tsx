"use client";

import { CheckCircle2 } from "lucide-react";
import { cn } from "cn";
import type { SelectOptionItem } from "@/components/settings/settings-data";
import type { UserPreferences } from "@/types/domain";

interface OptionGroupPanelProps<T extends string> {
  title: string;
  options: Array<SelectOptionItem<T>>;
  selected: T;
  disabled: boolean;
  onSelect: (value: T) => void;
}

export function OptionGroupPanel<T extends string>({
  title,
  options,
  selected,
  disabled,
  onSelect,
}: OptionGroupPanelProps<T>) {
  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-base font-bold text-[#111827] dark:text-foreground">
        {title}
      </h2>
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          disabled={disabled}
          onClick={() => onSelect(opt.value)}
          className={cn(
            "flex cursor-pointer items-center justify-between rounded-xl border p-4 text-left transition-all duration-200 ease-out hover:-translate-y-0.5 active:scale-[0.99]",
            selected === opt.value
              ? "border-[#2563eb] bg-[#eff6ff]/70 ring-1 ring-[#2563eb] dark:bg-accent"
              : "border-[#e5e7eb] hover:bg-[#f9fafb] dark:border-border dark:hover:bg-muted"
          )}
        >
          <div>
            <p className="text-sm font-semibold text-[#111827] dark:text-foreground">
              {opt.label}
            </p>
            <p className="text-xs text-[#6b7280] dark:text-muted-foreground">
              {opt.description}
            </p>
          </div>
          {selected === opt.value && (
            <CheckCircle2 className="h-5 w-5 shrink-0 text-[#2563eb]" />
          )}
        </button>
      ))}
    </div>
  );
}

interface NotificationTogglesProps {
  preferences: UserPreferences;
  disabled: boolean;
  reminderDays?: number;
  onChangeReminderDays?: (days: number) => void;
  onToggleTaskReminder: () => void;
  onToggleStreak: () => void;
}

export function NotificationToggles({
  preferences,
  disabled,
  reminderDays = 2,
  onChangeReminderDays,
  onToggleTaskReminder,
  onToggleStreak,
}: NotificationTogglesProps) {
  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-base font-bold text-[#111827] dark:text-foreground">
        Preferensi Notifikasi
      </h2>
      <button
        type="button"
        disabled={disabled}
        onClick={onToggleTaskReminder}
        className="flex cursor-pointer items-center justify-between rounded-xl border border-[#e5e7eb] p-4 text-left transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-[#f9fafb] active:scale-[0.99] dark:border-border dark:hover:bg-muted"
      >
        <div>
          <p className="text-sm font-semibold text-[#111827] dark:text-foreground">
            Pengingat Tugas
          </p>
          <p className="text-xs text-[#6b7280] dark:text-muted-foreground">
            Aktifkan tanda pengingat untuk tugas kuadran Do &amp; Decide.
          </p>
        </div>
        <span
          className={cn(
            "rounded-full px-3 py-1 text-xs font-semibold",
            preferences.taskReminder
              ? "bg-[#eff6ff] text-[#2563eb]"
              : "bg-[#f3f4f6] text-[#6b7280]"
          )}
        >
          {preferences.taskReminder ? "Aktif" : "Mati"}
        </span>
      </button>
      {preferences.taskReminder && onChangeReminderDays && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e5e7eb] bg-[#f9fafb] px-4 py-3 dark:border-border dark:bg-muted/40">
          <div>
            <label
              htmlFor="reminder-days-select"
              className="block text-sm font-medium text-[#111827] dark:text-foreground"
            >
              Ambang Pengingat Tenggat
            </label>
            <p className="text-xs text-[#6b7280] dark:text-muted-foreground">
              Kirim pengingat jika sisa waktu tugas maksimal sekian hari (1–7 hari).
            </p>
          </div>
          <select
            id="reminder-days-select"
            aria-label="Ambang pengingat tugas (hari)"
            disabled={disabled}
            value={reminderDays}
            onChange={(event) => onChangeReminderDays(Number(event.target.value))}
            className="rounded-lg border border-[#d1d5db] bg-white px-3 py-1.5 text-sm font-medium text-[#111827] outline-none focus:border-[#2563eb] dark:border-border dark:bg-card dark:text-foreground"
          >
            {[1, 2, 3, 4, 5, 6, 7].map((days) => (
              <option key={days} value={days}>
                {days} hari sebelum tenggat
              </option>
            ))}
          </select>
        </div>
      )}
      <button
        type="button"
        disabled={disabled}
        onClick={onToggleStreak}
        className="flex cursor-pointer items-center justify-between rounded-xl border border-[#e5e7eb] p-4 text-left transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-[#f9fafb] active:scale-[0.99] dark:border-border dark:hover:bg-muted"
      >
        <div>
          <p className="text-sm font-semibold text-[#111827] dark:text-foreground">
            Notifikasi Streak Belajar
          </p>
          <p className="text-xs text-[#6b7280] dark:text-muted-foreground">
            Tampilkan dorongan konsistensi belajar harian di header.
          </p>
        </div>
        <span
          className={cn(
            "rounded-full px-3 py-1 text-xs font-semibold",
            preferences.streakNotification
              ? "bg-[#eff6ff] text-[#2563eb]"
              : "bg-[#f3f4f6] text-[#6b7280]"
          )}
        >
          {preferences.streakNotification ? "Aktif" : "Mati"}
        </span>
      </button>
    </div>
  );
}
