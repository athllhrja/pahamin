"use client";

import { SmoothSelect } from "@/components/ui/smooth-select";
import { DOCUMENT_CATEGORIES } from "@/lib/schemas/academic";
import { useAcademicStore } from "@/lib/stores/academic-store";
import { useRuangPahamStore } from "@/lib/stores/ruang-paham-store";
import { cn } from "@/lib/utils";

export function SidebarDocFilters() {
  const categoryFilter = useRuangPahamStore((s) => s.docCategoryFilter) ?? "all";
  const courseFilter = useRuangPahamStore((s) => s.docCourseFilter) ?? "all";
  const showArchived = useRuangPahamStore((s) => s.showArchivedDocs) ?? false;
  const setCategoryFilter = useRuangPahamStore((s) => s.setDocCategoryFilter);
  const setCourseFilter = useRuangPahamStore((s) => s.setDocCourseFilter);
  const setShowArchived = useRuangPahamStore((s) => s.setShowArchivedDocs);
  const courses = useAcademicStore((s) => s.courses);

  return (
    <div className="mb-1.5 flex flex-col gap-1.5 px-1">
      <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#f3f4f6] p-0.5 text-[10px] font-semibold dark:bg-muted">
        <button
          type="button"
          onClick={() => setShowArchived?.(false)}
          className={cn(
            "cursor-pointer rounded-md py-1 transition",
            !showArchived
              ? "bg-white text-[#2563eb] shadow-2xs dark:bg-card"
              : "text-[#6b7280] dark:text-muted-foreground"
          )}
        >
          Aktif
        </button>
        <button
          type="button"
          onClick={() => setShowArchived?.(true)}
          className={cn(
            "cursor-pointer rounded-md py-1 transition",
            showArchived
              ? "bg-white text-[#2563eb] shadow-2xs dark:bg-card"
              : "text-[#6b7280] dark:text-muted-foreground"
          )}
        >
          Arsip
        </button>
      </div>
      <div className="flex gap-1">
        <SmoothSelect
          ariaLabel="Filter kategori dokumen"
          value={categoryFilter}
          onValueChange={(nextVal) => setCategoryFilter?.(nextVal)}
          className="min-w-0 flex-1 rounded-lg bg-[#f8fafc] px-2 py-1 text-[10px] font-medium"
          options={[
            { value: "all", label: "Semua Kategori" },
            ...DOCUMENT_CATEGORIES.map((c) => ({ value: c.key, label: c.label })),
          ]}
        />
        {courses.length > 0 && (
          <SmoothSelect
            ariaLabel="Filter mata kuliah dokumen"
            value={courseFilter}
            onValueChange={(nextVal) => setCourseFilter?.(nextVal)}
            className="min-w-0 flex-1 rounded-lg bg-[#f8fafc] px-2 py-1 text-[10px] font-medium"
            options={[
              { value: "all", label: "Semua Matkul" },
              ...courses.map((c) => ({ value: c.id, label: c.kode ? c.kode : c.nama })),
            ]}
          />
        )}
      </div>
    </div>
  );
}
