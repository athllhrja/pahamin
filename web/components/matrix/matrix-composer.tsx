"use client";

import { Calendar, Mic, Plus, Sparkles } from "lucide-react";
import { QUADRANT_CONFIG } from "@/components/matrix/quadrant-config";
import { useVoiceInput } from "@/lib/hooks/use-voice-input";
import type { QuadrantKey } from "@/lib/schemas/matrix";
import {
  classifyTaskText,
  formatDeadlineBadge,
} from "@/lib/utils/classify-task";

interface MatrixComposerProps {
  inputText: string;
  selectedQuadrant: QuadrantKey;
  selectedDeadline: string;
  isRecording: boolean;
  onChangeText: (value: string) => void;
  onChangeQuadrant: (quadrant: QuadrantKey) => void;
  onChangeDeadline: (deadline: string) => void;
  onSetRecording: (recording: boolean) => void;
  onSubmit: () => void;
}

export function MatrixComposer({
  inputText,
  selectedQuadrant,
  selectedDeadline,
  isRecording,
  onChangeText,
  onChangeQuadrant,
  onChangeDeadline,
  onSetRecording,
  onSubmit,
}: MatrixComposerProps) {
  const { toggleVoice } = useVoiceInput(
    isRecording,
    onSetRecording,
    (transcript) => {
      onChangeText(inputText ? `${inputText} ${transcript}` : transcript);
    }
  );

  const suggestion = classifyTaskText(inputText);
  const suggestionLabel = suggestion
    ? QUADRANT_CONFIG.find((q) => q.key === suggestion.quadrant)?.label ??
      suggestion.quadrant
    : null;
  const suggestedDeadlineBadge = suggestion?.suggestedDeadline
    ? formatDeadlineBadge(suggestion.suggestedDeadline)
    : null;
  const shouldShowSuggestion =
    Boolean(suggestion) &&
    (suggestion?.quadrant !== selectedQuadrant ||
      Boolean(
        suggestion?.suggestedDeadline &&
          suggestion.suggestedDeadline !== selectedDeadline
      ));

  return (
    <div className="z-20 shrink-0 px-4 pt-2 pb-5 sm:px-6">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-2">
        {shouldShowSuggestion && suggestion && suggestionLabel && (
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => {
                onChangeQuadrant(suggestion.quadrant);
                if (suggestion.suggestedDeadline) {
                  onChangeDeadline(suggestion.suggestedDeadline);
                }
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#dbeafe] bg-[#eff6ff] px-3 py-1 text-xs font-medium text-[#1e40af] shadow-2xs transition hover:bg-[#dbeafe]"
            >
              <Sparkles className="h-3 w-3 text-[#2563eb]" />
              <span>
                Saran: <strong>{suggestionLabel}</strong> ({suggestion.reason})
                {suggestedDeadlineBadge
                  ? ` • ${suggestedDeadlineBadge.label}`
                  : ""}
              </span>
              <span className="ml-1 rounded-full bg-[#2563eb] px-2 py-0.5 text-[10px] font-semibold text-white">
                Terapkan
              </span>
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#e5e7eb]/90 bg-white py-2.5 pr-3 pl-4 shadow-[0_10px_30px_rgba(37,99,235,0.10)] transition focus-within:border-[#2563eb]/60 sm:flex-nowrap">
          <label htmlFor="matrix-task-input" className="sr-only">
            Tambah tugas baru
          </label>
          <input
            id="matrix-task-input"
            type="text"
            value={inputText}
            onChange={(event) => onChangeText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                onSubmit();
              }
            }}
            placeholder="Tulis tugas baru (mis. Kumpul laporan besok)..."
            className="min-w-[160px] flex-1 bg-transparent text-sm text-[#111827] placeholder-[#9ca3af] outline-none sm:text-[15px]"
          />

          <div className="flex items-center gap-1.5">
            <label htmlFor="matrix-deadline-input" className="sr-only">
              Tenggat tugas
            </label>
            <div className="relative flex items-center rounded-full border border-[#e5e7eb] bg-[#f8fafc] px-2.5 py-1 text-xs text-[#374151]">
              <Calendar className="mr-1 h-3.5 w-3.5 shrink-0 text-[#6b7280]" />
              <input
                id="matrix-deadline-input"
                type="date"
                value={selectedDeadline}
                onChange={(event) => onChangeDeadline(event.target.value)}
                className="w-[108px] cursor-pointer bg-transparent text-[11px] outline-none"
              />
            </div>

            <label htmlFor="matrix-quadrant-select" className="sr-only">
              Pilih kuadran
            </label>
            <select
              id="matrix-quadrant-select"
              value={selectedQuadrant}
              onChange={(event) =>
                onChangeQuadrant(event.target.value as QuadrantKey)
              }
              className="cursor-pointer rounded-full border border-[#e5e7eb] bg-[#f8fafc] px-2.5 py-1.5 text-xs font-medium text-[#374151] outline-none transition hover:border-[#cbd5e1] focus:border-[#2563eb]"
            >
              {QUADRANT_CONFIG.map((quad) => (
                <option key={quad.key} value={quad.key}>
                  {quad.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={onSubmit}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-[#2563eb] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#1d4ed8]"
            >
              <span>Add</span>
              <Plus className="h-3.5 w-3.5" />
            </button>

            {isRecording ? (
              <button
                type="button"
                onClick={toggleVoice}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[#2563eb] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#1d4ed8]"
              >
                <span className="flex items-center gap-0.5" aria-hidden="true">
                  <span className="h-2 w-0.5 animate-pulse rounded-full bg-white" />
                  <span className="h-3.5 w-0.5 animate-pulse rounded-full bg-white" />
                  <span className="h-2 w-0.5 animate-pulse rounded-full bg-white" />
                </span>
                <span>Stop</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={toggleVoice}
                aria-label="Input suara"
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#6b7280] transition hover:bg-[#f3f4f6] hover:text-[#2563eb]"
              >
                <Mic className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
