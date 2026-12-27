"use client";

import { AlertTriangle, Pencil, Trash2 } from "lucide-react";
import type { CourseItem } from "@/lib/schemas/academic";
import { AGENDA_KINDS, type AgendaItem, type DayWorkloadWarning } from "@/lib/schemas/calendar";
import type { MatrixTaskItem } from "@/lib/schemas/matrix";

function formatWibTime(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return "--:--";
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(dt);
}

interface CalendarDayPanelProps {
  selectedDate: string;
  warning?: DayWorkloadWarning;
  dayAgendas: AgendaItem[];
  dayTasks: MatrixTaskItem[];
  courseMap: Map<string, CourseItem>;
  warningPrefix: string;
  noItemsText: string;
  onAddAgenda: () => void;
  onEditAgenda: (agenda: AgendaItem) => void;
  onDeleteAgenda: (id: string) => void;
}

export function CalendarDayPanel({
  selectedDate, warning, dayAgendas, dayTasks, courseMap,
  warningPrefix, noItemsText, onAddAgenda, onEditAgenda, onDeleteAgenda,
}: CalendarDayPanelProps) {
  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-[#e5e7eb] bg-white p-4 shadow-xs dark:border-border dark:bg-card">
      <div className="flex items-center justify-between border-b border-[#f3f4f6] pb-3 dark:border-border">
        <h2 className="text-sm font-bold text-[#111827] tabular-nums dark:text-foreground">
          Detail {selectedDate}
        </h2>
        <button type="button" onClick={onAddAgenda} className="cursor-pointer text-xs font-semibold text-[#2563eb] hover:underline">
          + Agenda
        </button>
      </div>
      {warning && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-2.5 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{warningPrefix} <strong>{warning.label}</strong></span>
        </div>
      )}
      {dayAgendas.length === 0 && dayTasks.length === 0 ? (
        <p className="py-6 text-center text-xs text-[#6b7280] dark:text-muted-foreground">{noItemsText}</p>
      ) : (
        <div className="flex flex-col gap-2">
          {dayAgendas.map((agenda) => (
            <div key={agenda.id} className="rounded-xl border border-[#e5e7eb] p-2.5 text-xs dark:border-border">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-block rounded bg-[#eff6ff] px-1.5 py-0.5 text-[10px] font-semibold text-[#2563eb]">
                    {AGENDA_KINDS.find((k) => k.key === agenda.jenis)?.label ?? agenda.jenis}
                  </span>
                  <p className="mt-1 font-semibold text-[#111827] dark:text-foreground">{agenda.judul}</p>
                  <p className="text-[11px] text-[#6b7280] tabular-nums">
                    {formatWibTime(agenda.mulaiPada)} - {formatWibTime(agenda.selesaiPada)} WIB
                    {agenda.matkulId && courseMap.get(agenda.matkulId) ? ` · ${courseMap.get(agenda.matkulId)?.nama}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button type="button" aria-label={`Ubah ${agenda.judul}`} onClick={() => onEditAgenda(agenda)} className="cursor-pointer rounded p-1 text-[#6b7280] hover:bg-[#f3f4f6]">
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" aria-label={`Hapus ${agenda.judul}`} onClick={() => onDeleteAgenda(agenda.id)} className="cursor-pointer rounded p-1 text-red-600 hover:bg-red-50">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
          {dayTasks.map((task) => (
            <div key={task.id} className="rounded-xl border border-[#f3f4f6] bg-[#f8fafc] p-2.5 text-xs dark:border-border dark:bg-background">
              <p className="font-semibold text-[#111827] dark:text-foreground">{task.judul}</p>
              <p className="mt-0.5 text-[11px] text-[#6b7280]">
                Tenggat tugas{task.selesai ? " (Selesai)" : ""}{task.estimasiMenit ? ` · ${task.estimasiMenit} mnt` : ""}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
