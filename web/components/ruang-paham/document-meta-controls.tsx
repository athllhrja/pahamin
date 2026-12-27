"use client";

import { useRef } from "react";
import { Archive, ArchiveRestore, CalendarPlus, FileUp, Loader2 } from "lucide-react";
import { SmoothSelect } from "@/components/ui/smooth-select";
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
  versi?: number;
  reuploading?: boolean;
  courses: CourseItem[];
  onUpdateMeta: (patch: { category?: DocumentCategory; matkulId?: string | null }) => void;
  onToggleArchive: (archive: boolean) => void;
  onExtractTasks?: () => void;
  onUpdateVersion?: (file: File) => void;
}

export function DocumentMetaControls({
  category,
  matkulId,
  archived,
  isReady,
  extractingTasks,
  versi = 1,
  reuploading = false,
  courses,
  onUpdateMeta,
  onToggleArchive,
  onExtractTasks,
  onUpdateVersion,
}: DocumentMetaControlsProps) {
  const versionInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="flex flex-wrap items-center gap-1.5 border-t border-[#f3f4f6] px-4 py-2 text-[11px] dark:border-border">
      <span className="rounded-full bg-[#f3f4f6] px-2 py-0.5 text-[10px] font-semibold text-[#4b5563] dark:bg-muted dark:text-muted-foreground">
        v{versi}
      </span>
      <SmoothSelect
        ariaLabel="Kategori akademik dokumen"
        value={category}
        onValueChange={(val) => onUpdateMeta({ category: val as DocumentCategory })}
        className="w-auto rounded-lg px-2 py-1 text-[11px] font-normal"
        options={DOCUMENT_CATEGORIES.map((item) => ({ value: item.key, label: item.label }))}
      />

      {courses.length > 0 && (
        <SmoothSelect
          ariaLabel="Mata kuliah dokumen"
          value={matkulId ?? ""}
          onValueChange={(val) => onUpdateMeta({ matkulId: val ? val : null })}
          className="w-auto max-w-[170px] rounded-lg px-2 py-1 text-[11px] font-normal"
          options={[
            { value: "", label: "Umum (tanpa matkul)" },
            ...courses.map((course) => ({ value: course.id, label: course.kode ? `${course.kode} · ${course.nama}` : course.nama })),
          ]}
        />
      )}

      {isReady && !archived && onExtractTasks && (
        <button
          type="button"
          disabled={extractingTasks}
          onClick={onExtractTasks}
          className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#dbeafe] bg-[#eff6ff] px-2.5 py-1 text-[11px] font-semibold text-[#2563eb] transition hover:bg-[#dbeafe] disabled:opacity-60 dark:border-border dark:bg-accent"
        >
          {extractingTasks ? <Loader2 className="h-3 w-3 animate-spin" /> : <CalendarPlus className="h-3 w-3" />}
          <span>{extractingTasks ? "Mengekstrak…" : "Ekstrak Tugas & Jadwal"}</span>
        </button>
      )}

      {isReady && !archived && onUpdateVersion && (
        <>
          <input
            ref={versionInputRef}
            type="file"
            accept="application/pdf"
            aria-label="Unggah versi PDF baru"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) onUpdateVersion(file);
              event.target.value = "";
            }}
          />
          <button
            type="button"
            disabled={reuploading}
            onClick={() => versionInputRef.current?.click()}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#e5e7eb] px-2.5 py-1 text-[11px] font-medium text-[#374151] transition hover:bg-[#f3f4f6] disabled:opacity-60 dark:border-border dark:text-foreground dark:hover:bg-accent"
          >
            <FileUp className="h-3 w-3" />
            <span>{reuploading ? "Memperbarui…" : "Perbarui Versi"}</span>
          </button>
        </>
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
