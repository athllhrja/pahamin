"use client";

import { MessageSquare, Trash2 } from "lucide-react";
import { cn } from "cn";
import type { SidebarDocumentItem } from "@/components/layout/app-sidebar";

interface SidebarDocumentListProps {
  documents: SidebarDocumentItem[];
  activeDocId: string | null;
  onSelectDoc: (id: string) => void;
  onDeleteDoc?: (id: string) => void;
}

export function SidebarDocumentList({
  documents,
  activeDocId,
  onSelectDoc,
  onDeleteDoc,
}: SidebarDocumentListProps) {
  if (documents.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-col gap-1">
      <span className="px-3 pb-1 text-xs font-semibold tracking-wider text-[#6b7280] uppercase dark:text-muted-foreground">
        Percakapan
      </span>
      {documents.map((doc) => (
        <div
          key={doc.id}
          className={cn(
            "group flex items-center justify-between rounded-lg px-3 py-2 text-xs transition",
            doc.id === activeDocId
              ? "bg-[#eff6ff] font-semibold text-[#2563eb] dark:bg-accent dark:text-foreground"
              : "text-[#6b7280] hover:bg-[#f3f4f6] hover:text-[#111827] dark:text-muted-foreground dark:hover:bg-accent dark:hover:text-foreground"
          )}
        >
          <button
            type="button"
            onClick={() => onSelectDoc(doc.id)}
            className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left"
          >
            <MessageSquare className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{doc.title}</span>
            {doc.status === "PROCESSING" && (
              <span className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-[#2563eb]" />
            )}
            {doc.status === "FAILED" && (
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-red-500" />
            )}
          </button>
          {onDeleteDoc && (
            <button
              type="button"
              onClick={() => onDeleteDoc(doc.id)}
              aria-label={`Hapus ${doc.title}`}
              className="ml-2 inline-flex shrink-0 cursor-pointer rounded p-1 text-[#9ca3af] hover:bg-red-50 hover:text-red-600 md:opacity-0 md:group-hover:opacity-100 md:focus:opacity-100 dark:hover:bg-red-950/40"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
