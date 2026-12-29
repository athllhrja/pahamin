"use client";

import { useRef } from "react";
import { Archive, ArchiveRestore, CalendarPlus, FileUp, Loader2 } from "lucide-react";
import { SmoothSelect } from "@/components/ui/smooth-select";
import {
  DOCUMENT_CATEGORIES,
  type CourseItem,
  type DocumentCategory,
} from "@/lib/schemas/academic";
import { cn } from "@/lib/utils";

interface DocumentMetaControlsProps {
  className?: string;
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
  className,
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
    <div
      className={cn(
        "flex flex-wrap items-center gap-1.5 border-t border-[#f3f4f6] px-3.5 py-2 text-[11px] md:px-4 dark:border-border",
        className
      )}
    >
      <span className="rounded-full bg-[#f3f4f6] px-2 py-0.5 text-[10px] font-semibold text-[#4b5563] dark:bg-muted dark:text-muted-foreground">
        v{versi}
      </span>
      <SmoothSelect
        ariaLabel="Kategori akademik dokumen"
        value={category}
        onValueChange={(val) => onUpdateMeta({ category: val as DocumentCategory })}
        className="min-h-11 w-auto rounded-lg px-2.5 py-1.5 text-[11px] font-normal md:min-h-0 md:px-2 md:py-1"
        options={DOCUMENT_CATEGORIES.map((item) => ({ value: item.key, label: item.label }))}
      />

      {courses.length > 0 && (
        <SmoothSelect
          ariaLabel="Mata kuliah dokumen"
          value={matkulId ?? ""}
          onValueChange={(val) => onUpdateMeta({ matkulId: val ? val : null })}
          className="min-h-11 w-auto max-w-full rounded-lg px-2.5 py-1.5 text-[11px] font-normal md:min-h-0 md:max-w-[170px] md:px-2 md:py-1"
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
          className="inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-full border border-[#dbeafe] bg-[#eff6ff] px-3 py-1.5 text-[11px] font-semibold text-[#2563eb] transition hover:bg-[#dbeafe] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none disabled:opacity-60 md:min-h-0 md:px-2.5 md:py-1 dark:border-border dark:bg-accent dark:text-accent-foreground"
        >
          {extractingTasks ? <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" /> : <CalendarPlus className="h-3 w-3" aria-hidden="true" />}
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
            className="inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-full border border-[#e5e7eb] px-3 py-1.5 text-[11px] font-medium text-[#374151] transition hover:bg-[#f3f4f6] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none disabled:opacity-60 md:min-h-0 md:px-2.5 md:py-1 dark:border-border dark:text-foreground dark:hover:bg-accent"
          >
            <FileUp className="h-3 w-3" aria-hidden="true" />
            <span>{reuploading ? "Memperbarui…" : "Perbarui Versi"}</span>
          </button>
        </>
      )}

      {isReady && (
        <button
          type="button"
          onClick={() => onToggleArchive(!archived)}
          className="ml-auto inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-full border border-[#e5e7eb] px-3 py-1.5 text-[11px] font-medium text-[#4b5563] transition hover:bg-[#f3f4f6] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none md:min-h-0 md:px-2.5 md:py-1 dark:border-border dark:text-muted-foreground dark:hover:bg-accent"
        >
          {archived ? <ArchiveRestore className="h-3 w-3" aria-hidden="true" /> : <Archive className="h-3 w-3" aria-hidden="true" />}
          <span>{archived ? "Pulihkan" : "Arsipkan"}</span>
        </button>
      )}
    </div>
  );
}
