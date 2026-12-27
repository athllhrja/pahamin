"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, CalendarDays, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { CalendarAgendaDialog } from "@/components/calendar/calendar-agenda-dialog";
import { CalendarDayPanel } from "@/components/calendar/calendar-day-panel";
import type { SidebarDocumentItem } from "@/components/layout/app-sidebar";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { useLanguage } from "@/components/providers/app-preferences-provider";
import { getTranslation } from "@/lib/i18n/translations";
import type { CourseItem, SemesterItem } from "@/lib/schemas/academic";
import { detectCalendarWorkloadWarnings, toJakartaIsoDate, type AgendaItem } from "@/lib/schemas/calendar";
import { getNormalizedTaskStatus, type MatrixTaskItem } from "@/lib/schemas/matrix";
import { useAcademicStore } from "@/lib/stores/academic-store";
import { useCalendarStore } from "@/lib/stores/calendar-store";
import { useMatrixStore } from "@/lib/stores/matrix-store";
import { cn } from "@/lib/utils";

const MONTH_NAMES = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const WEEKDAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

function buildMonthGridDays(year: number, month: number): string[] {
  const firstDow = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7;
  const start = new Date(Date.UTC(year, month, 1 - firstDow));
  return Array.from({ length: 42 }, (_, idx) =>
    new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate() + idx)).toISOString().slice(0, 10)
  );
}

interface CalendarViewProps {
  userId: string;
  userEmail: string;
  displayName: string;
  initialAgendas: AgendaItem[];
  initialTasks: MatrixTaskItem[];
  initialSemesters: SemesterItem[];
  initialCourses: CourseItem[];
  initialDocuments: SidebarDocumentItem[];
}

export function CalendarView({
  userId, userEmail, displayName, initialAgendas, initialTasks, initialSemesters, initialCourses, initialDocuments,
}: CalendarViewProps) {
  const { language } = useLanguage();
  const dict = getTranslation(language);
  const todayIso = useMemo(() => toJakartaIsoDate(new Date()) ?? "2026-01-01", []);
  const [cursorYm, setCursorYm] = useState(() => ({ year: Number(todayIso.slice(0, 4)), month: Number(todayIso.slice(5, 7)) - 1 }));
  const [selectedDate, setSelectedDate] = useState(todayIso);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingAgenda, setEditingAgenda] = useState<AgendaItem | null>(null);

  const agendas = useCalendarStore((s) => s.agendas);
  const hydrateCalendar = useCalendarStore((s) => s.hydrate);
  const tasks = useMatrixStore((s) => s.tasks);
  const hydrateTasks = useMatrixStore((s) => s.hydrate);
  const courses = useAcademicStore((s) => s.courses);
  const hydrateAcademic = useAcademicStore((s) => s.hydrate);

  useEffect(() => {
    hydrateCalendar(initialAgendas);
    hydrateTasks(initialTasks);
    hydrateAcademic(initialSemesters, initialCourses);
  }, [hydrateCalendar, initialAgendas, hydrateTasks, initialTasks, hydrateAcademic, initialSemesters, initialCourses]);

  const effectiveAgendas = agendas.length > 0 ? agendas : initialAgendas;
  const effectiveTasks = tasks.length > 0 ? tasks : initialTasks;
  const courseMap = useMemo(() => new Map((courses.length > 0 ? courses : initialCourses).map((c) => [c.id, c])), [courses, initialCourses]);
  const warnings = useMemo(() => detectCalendarWorkloadWarnings({ tasks: effectiveTasks, agendas: effectiveAgendas }), [effectiveTasks, effectiveAgendas]);
  const monthDays = useMemo(() => buildMonthGridDays(cursorYm.year, cursorYm.month), [cursorYm]);
  const activeMonthPrefix = `${cursorYm.year}-${String(cursorYm.month + 1).padStart(2, "0")}`;

  const agendasByDay = useMemo(() => {
    const map = new Map<string, AgendaItem[]>();
    for (const a of effectiveAgendas) {
      const day = toJakartaIsoDate(a.mulaiPada);
      if (day) map.set(day, [...(map.get(day) ?? []), a]);
    }
    return map;
  }, [effectiveAgendas]);

  const tasksByDay = useMemo(() => {
    const map = new Map<string, MatrixTaskItem[]>();
    for (const t of effectiveTasks) {
      if (getNormalizedTaskStatus(t) !== "ARCHIVED" && t.tenggat) map.set(t.tenggat, [...(map.get(t.tenggat) ?? []), t]);
    }
    return map;
  }, [effectiveTasks]);

  const shiftMonth = (delta: number) => {
    const dt = new Date(Date.UTC(cursorYm.year, cursorYm.month + delta, 1));
    setCursorYm({ year: dt.getUTCFullYear(), month: dt.getUTCMonth() });
  };

  return (
    <WorkspaceShell userEmail={userEmail} displayName={displayName} documents={initialDocuments}>
      <main className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6 sm:py-6 md:px-8">
        <div className="ui-enter mx-auto flex max-w-6xl flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-[#111827] dark:text-foreground">{dict.calendar.title}</h1>
              <p className="text-sm text-[#6b7280] dark:text-muted-foreground">{dict.calendar.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => { setEditingAgenda(null); setDialogOpen(true); }}
              className="flex cursor-pointer items-center gap-2 rounded-xl bg-[#2563eb] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1d4ed8]"
            >
              <Plus className="h-4 w-4" />
              <span>{dict.calendar.addAgenda}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            <section className="rounded-2xl border border-[#e5e7eb] bg-white p-4 shadow-xs lg:col-span-2 dark:border-border dark:bg-card">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-sm font-bold text-[#111827] dark:text-foreground">
                  <CalendarDays className="h-4 w-4 text-[#2563eb]" />
                  <span>{MONTH_NAMES[cursorYm.month]} {cursorYm.year}</span>
                </h2>
                <div className="flex items-center gap-1.5">
                  <button type="button" onClick={() => { setCursorYm({ year: Number(todayIso.slice(0, 4)), month: Number(todayIso.slice(5, 7)) - 1 }); setSelectedDate(todayIso); }} className="cursor-pointer rounded-lg border border-[#e5e7eb] px-2.5 py-1 text-xs font-semibold hover:bg-[#f3f4f6] dark:border-border">
                    {dict.common.today}
                  </button>
                  <button type="button" aria-label="Bulan sebelumnya" onClick={() => shiftMonth(-1)} className="cursor-pointer rounded-lg border border-[#e5e7eb] p-1.5 hover:bg-[#f3f4f6] dark:border-border">
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button type="button" aria-label="Bulan berikutnya" onClick={() => shiftMonth(1)} className="cursor-pointer rounded-lg border border-[#e5e7eb] p-1.5 hover:bg-[#f3f4f6] dark:border-border">
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-[#6b7280]">
                {WEEKDAYS.map((wd) => <div key={wd} className="py-1">{wd}</div>)}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {monthDays.map((iso) => {
                  const inMonth = iso.startsWith(activeMonthPrefix);
                  const w = warnings.get(iso);
                  const countA = agendasByDay.get(iso)?.length ?? 0;
                  const countT = tasksByDay.get(iso)?.length ?? 0;
                  return (
                    <button
                      key={iso}
                      type="button"
                      onClick={() => setSelectedDate(iso)}
                      title={w?.label}
                      className={cn(
                        "flex min-h-[68px] cursor-pointer flex-col items-start justify-between rounded-xl border p-1.5 text-left transition",
                        iso === selectedDate ? "border-[#2563eb] bg-[#eff6ff] dark:bg-accent" : "border-[#f3f4f6] hover:border-[#d1d5db] dark:border-border",
                        !inMonth && "opacity-45"
                      )}
                    >
                      <div className="flex w-full items-center justify-between">
                        <span className={cn("text-xs font-semibold tabular-nums", iso === todayIso && "text-[#2563eb]")}>{Number(iso.slice(8, 10))}</span>
                        {w && <AlertTriangle aria-label={w.label} className="h-3.5 w-3.5 text-amber-600" />}
                      </div>
                      <div className="flex flex-wrap gap-1 text-[10px]">
                        {countA > 0 && <span className="rounded bg-[#dbeafe] px-1 text-[#1e40af] dark:bg-blue-950/60 dark:text-blue-200">{countA} agd</span>}
                        {countT > 0 && <span className="rounded bg-[#fef3c7] px-1 text-[#92400e] dark:bg-amber-950/60 dark:text-amber-200">{countT} tgs</span>}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
            <CalendarDayPanel
              selectedDate={selectedDate}
              warning={warnings.get(selectedDate)}
              dayAgendas={agendasByDay.get(selectedDate) ?? []}
              dayTasks={tasksByDay.get(selectedDate) ?? []}
              courseMap={courseMap}
              warningPrefix={dict.calendar.warningPrefix}
              noItemsText={dict.calendar.noItemsDay}
              onAddAgenda={() => { setEditingAgenda(null); setDialogOpen(true); }}
              onEditAgenda={(agenda) => { setEditingAgenda(agenda); setDialogOpen(true); }}
              onDeleteAgenda={(id) => void useCalendarStore.getState().deleteAgenda(id)}
            />
          </div>
        </div>
      </main>
      <CalendarAgendaDialog open={dialogOpen} userId={userId} selectedDate={selectedDate} editingAgenda={editingAgenda} courses={courses.length > 0 ? courses : initialCourses} onOpenChange={setDialogOpen} />
    </WorkspaceShell>
  );
}
