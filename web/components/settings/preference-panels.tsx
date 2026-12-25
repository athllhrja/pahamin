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
  onToggleTaskReminder: () => void;
  onToggleStreak: () => void;
}

export function NotificationToggles({
  preferences,
  disabled,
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
