"use client";

import { Check } from "lucide-react";
import { COURSE_COLOR_PRESETS, type CourseColorHex } from "@/lib/schemas/academic";

interface CourseColorPickerProps {
  value: string;
  error?: string;
  onChange: (hex: CourseColorHex) => void;
}

export function CourseColorPicker({ value, error, onChange }: CourseColorPickerProps) {
  const selectedPreset =
    COURSE_COLOR_PRESETS.find((preset) => preset.hex === value) ?? COURSE_COLOR_PRESETS[0];

  return (
    <div>
      <span
        id="mk-warna-label"
        className="mb-1.5 block text-[11px] font-medium text-[#374151] dark:text-foreground"
      >
        Warna ({selectedPreset.label})
      </span>
      <div
        role="radiogroup"
        aria-labelledby="mk-warna-label"
        className="flex flex-wrap items-center gap-2 py-0.5"
      >
        {COURSE_COLOR_PRESETS.map((preset) => {
          const active = value === preset.hex;
          return (
            <button
              key={preset.hex}
              type="button"
              role="radio"
              aria-checked={active}
              aria-label={`Pilih warna ${preset.label} (${preset.hex})`}
              title={`${preset.label} (${preset.hex})`}
              onClick={() => onChange(preset.hex)}
              className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-white transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563eb] ${preset.dotClass} ${active ? `ring-2 ring-offset-2 ring-offset-white dark:ring-offset-card ${preset.ringClass}` : "opacity-80 hover:opacity-100"}`}
            >
              {active && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
            </button>
          );
        })}
      </div>
      {error && <p className="mt-1 text-[11px] text-red-600">{error}</p>}
    </div>
  );
}
