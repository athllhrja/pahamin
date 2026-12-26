"use client";

import { Archive, ArchiveRestore, CalendarPlus, Loader2 } from "lucide-react";
import {
  DOCUMENT_CATEGORIES,
  type CourseItem,
  type DocumentCategory,
} from "@/lib/schemas/academic";

interface DocumentMetaControlsProps {
  category: DocumentCategory;
  matkulId: string | null;
  archived: boolean;
  isReady: boolean;
  extractingTasks: boolean;
  courses: CourseItem[];
  onUpdateMeta: (patch: { category?: DocumentCategory; matkulId?: string | null }) => void;
  onToggleArchive: (archive: boolean) => void;
  onExtractTasks?: () => void;
}

export function DocumentMetaControls({
  category,
  matkulId,
  archived,
  isReady,
  extractingTasks,
  courses,
  onUpdateMeta,
  onToggleArchive,
  onExtractTasks,
}: DocumentMetaControlsProps) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 border-t border-[#f3f4f6] px-4 py-2 text-[11px] dark:border-border">
      <select
        aria-label="Kategori akademik dokumen"
        value={category}
        onChange={(event) => onUpdateMeta({ category: event.target.value as DocumentCategory })}
        className="rounded-lg border border-[#e5e7eb] bg-[#f8fafc] px-2 py-1 text-[11px] text-[#374151] dark:border-border dark:bg-background dark:text-foreground"
      >
        {DOCUMENT_CATEGORIES.map((item) => (
          <option key={item.key} value={item.key}>
            {item.label}
          </option>
        ))}
      </select>

      {courses.length > 0 && (
        <select
          aria-label="Mata kuliah dokumen"
          value={matkulId ?? ""}
          onChange={(event) =>
            onUpdateMeta({ matkulId: event.target.value ? event.target.value : null })
          }
          className="max-w-[170px] rounded-lg border border-[#e5e7eb] bg-[#f8fafc] px-2 py-1 text-[11px] text-[#374151] dark:border-border dark:bg-background dark:text-foreground"
        >
          <option value="">Umum (tanpa matkul)</option>
          {courses.map((course) => (
            <option key={course.id} value={course.id}>
              {course.kode ? `${course.kode} · ${course.nama}` : course.nama}
            </option>
          ))}
        </select>
      )}

      {isReady && !archived && onExtractTasks && (
        <button
          type="button"
          disabled={extractingTasks}
          onClick={onExtractTasks}
          className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#dbeafe] bg-[#eff6ff] px-2.5 py-1 text-[11px] font-semibold text-[#2563eb] transition hover:bg-[#dbeafe] disabled:opacity-60 dark:border-border dark:bg-accent"
        >
          {extractingTasks ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <CalendarPlus className="h-3 w-3" />
          )}
          <span>{extractingTasks ? "Mengekstrak…" : "Ekstrak Tugas & Jadwal"}</span>
        </button>
      )}

      {isReady && (
        <button
          type="button"
          onClick={() => onToggleArchive(!archived)}
          className="ml-auto inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#e5e7eb] px-2.5 py-1 text-[11px] font-medium text-[#4b5563] transition hover:bg-[#f3f4f6] dark:border-border dark:text-muted-foreground dark:hover:bg-accent"
        >
          {archived ? <ArchiveRestore className="h-3 w-3" /> : <Archive className="h-3 w-3" />}
          <span>{archived ? "Pulihkan" : "Arsipkan"}</span>
        </button>
      )}
    </div>
  );
}
