"use client";

import { type SidebarDocumentItem } from "@/components/layout/app-sidebar";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { ExplanationStyleList } from "@/components/pengaturan/explanation-style-list";
import type { ExplanationMode } from "@/lib/stores/ruang-paham-store";

interface ChatSettingsViewProps {
  userId?: string;
  userEmail: string;
  displayName: string;
  initialDocuments?: SidebarDocumentItem[];
  initialStyle?: ExplanationMode;
}

export function ChatSettingsView({
  userId,
  userEmail,
  displayName,
  initialDocuments,
  initialStyle,
}: ChatSettingsViewProps) {
  return (
    <WorkspaceShell
      userEmail={userEmail}
      displayName={displayName}
      documents={initialDocuments}
    >
      <main className="flex flex-1 flex-col items-center overflow-y-auto px-4 py-8 sm:px-6">
        <div className="ui-enter w-full max-w-2xl rounded-[24px] border border-[#e5e7eb]/80 bg-white p-6 shadow-[0_10px_30px_rgba(15,23,42,0.06)] sm:p-8 dark:border-border dark:bg-card">
          <h1 className="text-xl font-bold tracking-tight text-[#111827] sm:text-2xl dark:text-foreground">
            Gaya Penjelasan
          </h1>
          <p className="mt-1.5 mb-6 text-sm text-[#6b7280] dark:text-muted-foreground">
            Pilih cara PahamIn menjelaskan materi untukmu.
          </p>

          <ExplanationStyleList userId={userId} initialStyle={initialStyle} />
        </div>
      </main>
    </WorkspaceShell>
  );
}
