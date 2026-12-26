"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Loader2, MessageSquare, Trash2 } from "lucide-react";
import { SidebarDocFilters } from "@/components/layout/sidebar-doc-filters";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useRuangPahamStore, type DocumentItem } from "@/lib/stores/ruang-paham-store";
import { cn } from "@/lib/utils";

const STATUS_BADGE_MAP: Record<string, { label: string; className: string }> = {
  READY: { label: "Siap", className: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300" },
  COMPLETED: { label: "Siap", className: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300" },
  PROCESSING: { label: "Proses", className: "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300" },
  PENDING: { label: "Antre", className: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300" },
  FAILED: { label: "Gagal", className: "bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-300" },
  ARCHIVED: { label: "Arsip", className: "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300" },
};

interface SidebarDocumentsProps {
  documents: DocumentItem[];
  activeDocId: string | null;
  onSelectDoc: (docId: string) => void;
  onDeleteDoc?: (doc: DocumentItem) => Promise<void> | void;
  hasMoreDocuments?: boolean;
  loadingMoreDocs?: boolean;
  onLoadMoreDocuments?: () => void;
}

export function SidebarDocuments({
  documents,
  activeDocId,
  onSelectDoc,
  onDeleteDoc,
  hasMoreDocuments = false,
  loadingMoreDocs = false,
  onLoadMoreDocuments,
}: SidebarDocumentsProps) {
  const [pendingDelete, setPendingDelete] = useState<DocumentItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const showArchivedDocs = useRuangPahamStore((s) => s.showArchivedDocs) ?? false;
  const docCategoryFilter = useRuangPahamStore((s) => s.docCategoryFilter) ?? "all";
  const docCourseFilter = useRuangPahamStore((s) => s.docCourseFilter) ?? "all";

  const filteredDocuments = useMemo(
    () =>
      documents.filter((doc) => {
        const isArchived = Boolean(doc.archived);
        if (showArchivedDocs ? !isArchived : isArchived) return false;
        if (docCategoryFilter !== "all" && (doc.category ?? "materi") !== docCategoryFilter) {
          return false;
        }
        if (docCourseFilter !== "all" && doc.matkulId !== docCourseFilter) {
          return false;
        }
        return true;
      }),
    [documents, showArchivedDocs, docCategoryFilter, docCourseFilter]
  );

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMoreDocuments || !onLoadMoreDocuments) return;
    const observer = new IntersectionObserver(
      (entries) => { if (entries[0]?.isIntersecting && !loadingMoreDocs) onLoadMoreDocuments(); },
      { rootMargin: "80px" }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMoreDocuments, loadingMoreDocs, onLoadMoreDocuments]);

  if (documents.length === 0) {
    return null;
  }

  const handleConfirmDelete = async () => {
    if (!pendingDelete || !onDeleteDoc) return;
    setIsDeleting(true);
    try {
      await onDeleteDoc(pendingDelete);
      setPendingDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <div className="flex flex-col gap-1">
        <span className="px-3 pb-1 text-xs font-semibold text-[#374151] dark:text-muted-foreground">
          Percakapan
        </span>
        <SidebarDocFilters />
        {filteredDocuments.length === 0 ? (
          <p className="px-3 py-2 text-[11px] text-[#9ca3af] dark:text-muted-foreground">
            Tidak ada dokumen pada filter ini.
          </p>
        ) : (
          filteredDocuments.map((doc) => {
            const badgeKey = doc.archived ? "ARCHIVED" : doc.status.toUpperCase();
            const statusInfo = STATUS_BADGE_MAP[badgeKey] ?? STATUS_BADGE_MAP.PENDING;
            const isActive = doc.id === activeDocId;

            return (
              <div
                key={doc.id}
                className={cn(
                  "group flex items-center justify-between gap-1.5 rounded-lg px-3 py-2 text-xs transition",
                  isActive
                    ? "bg-[#eff6ff] font-semibold text-[#2563eb] dark:bg-accent dark:text-foreground"
                    : "text-[#6b7280] hover:bg-[#f3f4f6] hover:text-[#111827] dark:text-muted-foreground dark:hover:bg-accent dark:hover:text-foreground"
                )}
              >
                <button
                  type="button"
                  onClick={() => onSelectDoc(doc.id)}
                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded text-left focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none"
                >
                  <MessageSquare className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{doc.title}</span>
                </button>
                <span className={cn("shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-medium", statusInfo.className)}>
                  {statusInfo.label}
                </span>
                {onDeleteDoc && (
                  <button
                    type="button"
                    onClick={() => setPendingDelete(doc)}
                    aria-label={`Hapus ${doc.title}`}
                    className="inline-flex shrink-0 cursor-pointer rounded p-1 text-[#9ca3af] opacity-100 transition hover:bg-red-50 hover:text-red-600 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100 dark:text-muted-foreground dark:hover:bg-red-950/40 dark:hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            );
          })
        )}

        {hasMoreDocuments && (
          <div ref={sentinelRef} className="flex items-center justify-center py-2 text-[#6b7280] dark:text-muted-foreground">
            {loadingMoreDocs && <Loader2 className="h-4 w-4 animate-spin text-[#2563eb]" />}
          </div>
        )}
      </div>

      <AlertDialog open={Boolean(pendingDelete)} onOpenChange={(open) => { if (!open && !isDeleting) setPendingDelete(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus dokumen ini?</AlertDialogTitle>
            <AlertDialogDescription>
              Dokumen <span className="font-semibold text-[#111827] dark:text-foreground">{pendingDelete?.title}</span> beserta berkas PDF dan riwayat percakapannya akan dihapus permanen.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Batal</AlertDialogCancel>
            <AlertDialogAction variant="destructive" disabled={isDeleting} onClick={() => void handleConfirmDelete()}>
              {isDeleting ? "Menghapus…" : "Hapus"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
