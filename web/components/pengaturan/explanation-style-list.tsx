"use client";

import { useEffect, useRef } from "react";
import { Coffee, Lightbulb, ListOrdered } from "lucide-react";
import { toast } from "sonner";
import { StyleOptionCard } from "@/components/pengaturan/style-option-card";
import {
  useRuangPahamStore,
  type ExplanationMode,
} from "@/lib/stores/ruang-paham-store";

export interface ExplanationStyleOption {
  key: ExplanationMode;
  label: string;
  description: string;
  icon: typeof Coffee;
}

export const EXPLANATION_STYLE_OPTIONS: ExplanationStyleOption[] = [
  {
    key: "santai",
    label: "Santai",
    description: "Bahasa kasual dan mudah dicerna.",
    icon: Coffee,
  },
  {
    key: "analogi",
    label: "Analogi",
    description: "Konsep dijelaskan lewat perumpamaan sederhana.",
    icon: Lightbulb,
  },
  {
    key: "step-by-step",
    label: "Step-by-step",
    description: "Materi dibedah bertahap, satu langkah per satu.",
    icon: ListOrdered,
  },
];

export const EXPLANATION_STYLE_LABEL_MAP: Record<ExplanationMode, string> = {
  santai: "Santai",
  analogi: "Analogi",
  "step-by-step": "Step-by-step",
};

interface ExplanationStyleListProps {
  userId?: string;
  initialStyle?: ExplanationMode;
  onSelected?: (style: ExplanationMode) => void;
}

export function ExplanationStyleList({
  userId,
  initialStyle,
  onSelected,
}: ExplanationStyleListProps) {
  const activeStyle = useRuangPahamStore((state) => state.activeStyle);
  const setActiveStyle = useRuangPahamStore((state) => state.setActiveStyle);
  const syncStylePreference = useRuangPahamStore((state) => state.syncStylePreference);
  const appliedInitialRef = useRef(false);

  useEffect(() => {
    if (!appliedInitialRef.current && initialStyle) {
      appliedInitialRef.current = true;
      if (initialStyle !== activeStyle) {
        setActiveStyle(initialStyle);
      }
    }
  }, [initialStyle, activeStyle, setActiveStyle]);

  const handleSelectStyle = async (style: ExplanationMode) => {
    if (syncStylePreference && userId) {
      const ok = await syncStylePreference(style, userId);
      if (!ok) {
        return;
      }
    } else if (style !== activeStyle) {
      setActiveStyle(style);
    }
    toast.success("Gaya penjelasan disimpan");
    onSelected?.(style);
  };

  return (
    <div
      role="radiogroup"
      aria-label="Gaya Penjelasan"
      className="flex flex-col gap-3"
    >
      {EXPLANATION_STYLE_OPTIONS.map((option) => (
        <StyleOptionCard
          key={option.key}
          label={option.label}
          description={option.description}
          icon={option.icon}
          selected={activeStyle === option.key}
          onSelect={() => handleSelectStyle(option.key)}
        />
      ))}
    </div>
  );
}
