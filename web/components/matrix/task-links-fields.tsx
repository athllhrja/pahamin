"use client";

import type { SidebarDocumentItem } from "@/components/layout/app-sidebar";
import type { CourseItem } from "@/lib/schemas/academic";
import type { TaskStatus } from "@/lib/schemas/matrix";

interface TaskLinksFieldsProps {
  status: TaskStatus;
  matkulId: string | null;
  linkedDocIds: string[];
  courses: CourseItem[];
  documents: SidebarDocumentItem[];
  disabled: boolean;
  onChangeStatus: (status: TaskStatus) => void;
  onChangeCourse: (matkulId: string | null) => void;
  onToggleDocument: (docId: string) => void;
}

export function TaskLinksFields({
  status,
  matkulId,
  linkedDocIds,
  courses,
  documents,
  disabled,
  onChangeStatus,
  onChangeCourse,
  onToggleDocument,
}: TaskLinksFieldsProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <label htmlFor="edit-task-status" className="text-xs font-semibold text-[#374151] dark:text-foreground">
            Status Progres
          </label>
          <select
            id="edit-task-status"
            disabled={disabled}
            value={status}
            onChange={(event) => onChangeStatus(event.target.value as TaskStatus)}
            className="rounded-xl border border-[#d1d5db] bg-[#f9fafb] px-3 py-2 text-xs text-[#111827] dark:border-border dark:bg-muted/50 dark:text-foreground"
          >
            <option value="TODO">Belum Mulai</option>
            <option value="IN_PROGRESS">Sedang Dikerjakan</option>
            <option value="DONE">Selesai</option>
            <option value="ARCHIVED">Diarsipkan</option>
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="edit-task-course" className="text-xs font-semibold text-[#374151] dark:text-foreground">
            Mata Kuliah
          </label>
          <select
            id="edit-task-course"
            disabled={disabled}
            value={matkulId ?? ""}
            onChange={(event) => onChangeCourse(event.target.value ? event.target.value : null)}
            className="rounded-xl border border-[#d1d5db] bg-[#f9fafb] px-3 py-2 text-xs text-[#111827] dark:border-border dark:bg-muted/50 dark:text-foreground"
          >
            <option value="">Umum (tanpa mata kuliah)</option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.kode ? `${course.kode} - ${course.nama}` : course.nama}
              </option>
            ))}
          </select>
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
