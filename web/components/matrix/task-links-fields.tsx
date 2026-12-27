"use client";

import type { SidebarDocumentItem } from "@/components/layout/app-sidebar";
import { SmoothSelect } from "@/components/ui/smooth-select";
import type { CourseItem } from "@/lib/schemas/academic";
import type {
  MatrixTaskItem,
  RecurrenceFrequency,
  RecurrenceRule,
  TaskStatus,
} from "@/lib/schemas/matrix";

interface TaskLinksFieldsProps {
  currentTaskId: string;
  status: TaskStatus;
  matkulId: string | null;
  prasyaratTugasId: string | null;
  estimasiMenit: number | null;
  aturanUlang: RecurrenceRule | null;
  linkedDocIds: string[];
  allTasks: MatrixTaskItem[];
  courses: CourseItem[];
  documents: SidebarDocumentItem[];
  disabled: boolean;
  onChangeStatus: (status: TaskStatus) => void;
  onChangeCourse: (matkulId: string | null) => void;
  onChangePrereq: (taskId: string | null) => void;
  onChangeEstimasi: (minutes: number | null) => void;
  onChangeRecurrence: (rule: RecurrenceRule | null) => void;
  onToggleDocument: (docId: string) => void;
}

export function TaskLinksFields({
  currentTaskId,
  status,
  matkulId,
  prasyaratTugasId,
  estimasiMenit,
  aturanUlang,
  linkedDocIds,
  allTasks,
  courses,
  documents,
  disabled,
  onChangeStatus,
  onChangeCourse,
  onChangePrereq,
  onChangeEstimasi,
  onChangeRecurrence,
  onToggleDocument,
}: TaskLinksFieldsProps) {
  const candidatePrereqs = allTasks.filter((t) => t.id !== currentTaskId);
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <label htmlFor="edit-task-status" className="text-xs font-semibold text-[#374151] dark:text-foreground">Status Progres</label>
          <SmoothSelect
            id="edit-task-status" ariaLabel="Status Progres" disabled={disabled} value={status}
            onValueChange={(val) => onChangeStatus(val as TaskStatus)}
            options={[
              { value: "TODO", label: "Belum Mulai" },
              { value: "IN_PROGRESS", label: "Sedang Dikerjakan" },
              { value: "DONE", label: "Selesai" },
              { value: "ARCHIVED", label: "Diarsipkan" },
            ]}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="edit-task-course" className="text-xs font-semibold text-[#374151] dark:text-foreground">Mata Kuliah</label>
          <SmoothSelect
            id="edit-task-course" ariaLabel="Mata Kuliah" disabled={disabled} value={matkulId ?? ""}
            onValueChange={(val) => onChangeCourse(val ? val : null)}
            options={[
              { value: "", label: "Umum (tanpa mata kuliah)" },
              ...courses.map((c) => ({ value: c.id, label: c.kode ? `${c.kode} - ${c.nama}` : c.nama })),
            ]}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <div className="flex flex-col gap-1">
          <label htmlFor="edit-task-prereq" className="text-xs font-semibold text-[#374151] dark:text-foreground">Prasyarat Tugas</label>
          <SmoothSelect
            id="edit-task-prereq" ariaLabel="Prasyarat Tugas" disabled={disabled} value={prasyaratTugasId ?? ""}
            onValueChange={(val) => onChangePrereq(val ? val : null)}
            options={[
              { value: "", label: "Tanpa prasyarat" },
              ...candidatePrereqs.map((item) => ({ value: item.id, label: item.judul })),
            ]}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="edit-task-estimasi" className="text-xs font-semibold text-[#374151] dark:text-foreground">Estimasi (5–1440 mnt)</label>
          <input
            id="edit-task-estimasi" type="number" min={5} max={1440} step={5} disabled={disabled}
            placeholder="Misal 45" value={estimasiMenit ?? ""}
            onChange={(event) => { const raw = event.target.value.trim(); onChangeEstimasi(raw ? Math.trunc(Number(raw)) : null); }}
            className="rounded-xl border border-[#d1d5db] bg-[#f8fafc] px-3 py-2 text-xs text-[#111827] dark:border-border dark:bg-muted/50 dark:text-foreground"
          />
          <div className="flex flex-wrap gap-1 pt-0.5">
            {([{ label: "15m", val: 15 }, { label: "30m", val: 30 }, { label: "1j", val: 60 }, { label: "2j", val: 120 }] as const).map((preset) => (
              <button
                key={preset.label} type="button" disabled={disabled}
                onClick={() => onChangeEstimasi(estimasiMenit === preset.val ? null : preset.val)}
                className={`cursor-pointer rounded-md border px-1.5 py-0.5 text-[10px] font-medium transition ${estimasiMenit === preset.val ? "border-[#2563eb] bg-[#eff6ff] text-[#2563eb]" : "border-[#e5e7eb] text-[#6b7280] hover:border-[#93c5fd] dark:border-border"}`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="edit-task-recurrence" className="text-xs font-semibold text-[#374151] dark:text-foreground">Pengulangan</label>
          <SmoothSelect
            id="edit-task-recurrence" ariaLabel="Pengulangan" disabled={disabled} value={aturanUlang?.frekuensi ?? "none"}
            onValueChange={(val) => onChangeRecurrence(val === "mingguan" || val === "bulanan" ? { frekuensi: val as RecurrenceFrequency, interval: 1 } : null)}
            options={[
              { value: "none", label: "Tidak berulang" },
              { value: "mingguan", label: "Mingguan" },
              { value: "bulanan", label: "Bulanan" },
            ]}
          />
        </div>
      </div>

      {documents.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-[#374151] dark:text-foreground">
            Tautkan Dokumen Materi
          </span>
          <div className="flex max-h-28 flex-col gap-1 overflow-y-auto rounded-xl border border-[#e5e7eb] bg-[#f9fafb] p-2 dark:border-border dark:bg-muted/40">
            {documents.map((doc) => {
              const checked = linkedDocIds.includes(doc.id);
              return (
                <label
                  key={doc.id}
                  className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1 text-xs text-[#111827] hover:bg-white dark:text-foreground dark:hover:bg-card"
                >
                  <input
                    type="checkbox"
                    disabled={disabled}
                    checked={checked}
                    onChange={() => onToggleDocument(doc.id)}
                    className="h-3.5 w-3.5 rounded border-[#d1d5db] text-[#2563eb]"
                  />
                  <span className="truncate">{doc.title}</span>
                </label>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
