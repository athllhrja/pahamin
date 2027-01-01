"use client";

import { useMemo, useState } from "react";
import { Download, FileSpreadsheet, FileText, History, ShieldCheck } from "lucide-react";
import type { SidebarDocumentItem } from "@/components/layout/app-sidebar";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { useLanguage } from "@/components/providers/app-preferences-provider";
import {
  buildPortableCsvExport,
  buildPortableJsonExport,
  type PortableExportBundle,
} from "@/lib/activity/export-user-data";
import { getTranslation } from "@/lib/i18n/translations";
import { cn } from "@/lib/utils";

interface ActivityExportViewProps {
  bundle: PortableExportBundle;
  initialDocuments: SidebarDocumentItem[];
}

function triggerFileDownload(content: string, mimeType: string, fileName: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function formatWibDateTime(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(dt);
}

export function ActivityExportView({ bundle, initialDocuments }: ActivityExportViewProps) {
  const { language } = useLanguage();
  const dict = getTranslation(language);
  const [entityFilter, setEntityFilter] = useState<string>("all");

  const filteredActivities = useMemo(() => {
    if (entityFilter === "all") return bundle.activities;
    return bundle.activities.filter((act) => act.entitasJenis === entityFilter);
  }, [bundle.activities, entityFilter]);

  const dateTag = bundle.exportedAt.slice(0, 10);

  return (
    <WorkspaceShell
      userEmail={bundle.user.email}
      displayName={bundle.user.displayName}
      documents={initialDocuments}
    >
      <main className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6 sm:py-6 md:px-8">
        <div className="ui-enter mx-auto flex max-w-5xl flex-col gap-5">
          <div>
            <h1 className="text-2xl font-bold text-[#111827] dark:text-foreground">
              {dict.history.title}
            </h1>
            <p className="text-sm text-[#6b7280] dark:text-muted-foreground">
              {dict.history.subtitle}
            </p>
          </div>

          <section className="rounded-2xl border border-[#e5e7eb] bg-white p-5 shadow-xs dark:border-border dark:bg-card">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="max-w-2xl">
                <h2 className="flex items-center gap-2 text-sm font-bold text-[#111827] dark:text-foreground">
                  <Download className="h-4 w-4 text-[#2563eb]" />
                  <span>{dict.history.exportTitle}</span>
                </h2>
                <p className="mt-1 text-xs text-[#6b7280] dark:text-muted-foreground">
                  {dict.history.exportDesc}
                </p>
                <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-[#374151] dark:text-muted-foreground">
                  <span className="rounded-md bg-[#f3f4f6] px-2 py-0.5 dark:bg-muted">{bundle.tasks.length} tugas</span>
                  <span className="rounded-md bg-[#f3f4f6] px-2 py-0.5 dark:bg-muted">{bundle.agendas.length} agenda</span>
                  <span className="rounded-md bg-[#f3f4f6] px-2 py-0.5 dark:bg-muted">{bundle.documents.length} dokumen</span>
                  <span className="rounded-md bg-[#f3f4f6] px-2 py-0.5 dark:bg-muted">{bundle.courses.length} matkul</span>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    triggerFileDownload(
                      buildPortableJsonExport(bundle),
                      "application/json",
                      `pahamin-export-${dateTag}.json`
                    )
                  }
                  className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#2563eb] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1d4ed8]"
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>{dict.history.downloadJson}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    triggerFileDownload(
                      buildPortableCsvExport(bundle),
                      "text/csv;charset=utf-8",
                      `pahamin-export-${dateTag}.csv`
                    )
                  }
                  className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#e5e7eb] bg-white px-3.5 py-2 text-xs font-semibold text-[#111827] hover:bg-[#f3f4f6] dark:border-border dark:bg-card dark:text-foreground"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5 text-[#2563eb]" />
                  <span>{dict.history.downloadCsv}</span>
                </button>
              </div>
            </div>
            <p className="mt-3 flex items-center gap-1.5 text-[11px] text-emerald-700 dark:text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              <span>{dict.history.privacyNote}</span>
            </p>
          </section>

          <section className="rounded-2xl border border-[#e5e7eb] bg-white p-5 shadow-xs dark:border-border dark:bg-card">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#f3f4f6] pb-3 dark:border-border">
              <h2 className="flex items-center gap-2 text-sm font-bold text-[#111827] dark:text-foreground">
                <History className="h-4 w-4 text-[#2563eb]" />
                <span>{dict.history.timelineTitle}</span>
              </h2>
              <div className="flex flex-wrap gap-1 rounded-full bg-[#eef4ff] p-1 dark:bg-muted">
                {[
                  { key: "all", label: dict.common.all },
                  { key: "tugas", label: "Tugas" },
                  { key: "dokumen", label: "Dokumen" },
                  { key: "agenda", label: "Agenda" },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setEntityFilter(opt.key)}
                    className={cn(
                      "cursor-pointer rounded-full px-2.5 py-1 text-xs font-semibold",
                      entityFilter === opt.key ? "bg-white text-[#2563eb] shadow-2xs dark:bg-card" : "text-[#4b5563] dark:text-muted-foreground"
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredActivities.length === 0 ? (
              <p className="py-8 text-center text-xs text-[#6b7280] dark:text-muted-foreground">
                {dict.history.noActivities}
              </p>
            ) : (
              <ul className="divide-y divide-[#f3f4f6] dark:divide-border">
                {filteredActivities.map((item) => (
                  <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs">
                    <div className="flex items-center gap-2.5">
                      <span className="rounded-md bg-[#eff6ff] px-2 py-0.5 text-[10px] font-semibold text-[#2563eb] uppercase">
                        {item.entitasJenis}
                      </span>
                      <span className="font-medium text-[#111827] dark:text-foreground">
                        {item.ringkasan}
                      </span>
                    </div>
                    <span className="text-[11px] text-[#6b7280] tabular-nums dark:text-muted-foreground">
                      {formatWibDateTime(item.dibuatPada)} WIB
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </main>
    </WorkspaceShell>
  );
}
