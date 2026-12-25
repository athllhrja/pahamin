"use client";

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
  onSelected?: (style: ExplanationMode) => void;
}

export function ExplanationStyleList({
  onSelected,
}: ExplanationStyleListProps) {
  const activeStyle = useRuangPahamStore((state) => state.activeStyle);
  const setActiveStyle = useRuangPahamStore((state) => state.setActiveStyle);

  const handleSelectStyle = (style: ExplanationMode) => {
    if (style !== activeStyle) {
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
