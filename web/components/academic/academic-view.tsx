"use client";

import { useEffect } from "react";
import type { SidebarDocumentItem } from "@/components/layout/app-sidebar";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { CourseSection } from "@/components/academic/course-section";
import { SemesterSection } from "@/components/academic/semester-section";
import type { CourseItem, SemesterItem } from "@/lib/schemas/academic";
import { useAcademicStore } from "@/lib/stores/academic-store";

interface AcademicViewProps {
  userId: string;
  userEmail: string;
  displayName: string;
  initialSemesters: SemesterItem[];
  initialCourses: CourseItem[];
  initialDocuments: SidebarDocumentItem[];
}

export function AcademicView({
  userId,
  userEmail,
  displayName,
  initialSemesters,
  initialCourses,
  initialDocuments,
}: AcademicViewProps) {
  const hydrate = useAcademicStore((state) => state.hydrate);

  useEffect(() => {
    hydrate(initialSemesters, initialCourses);
  }, [hydrate, initialSemesters, initialCourses]);

  return (
    <WorkspaceShell
      userEmail={userEmail}
      displayName={displayName}
      documents={initialDocuments}
    >
      <main className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6 sm:py-6 md:px-8">
        <div className="ui-enter mx-auto flex max-w-5xl flex-col gap-5">
          <div>
            <h1 className="text-2xl font-bold text-[#111827] dark:text-foreground">
              Semester &amp; Mata Kuliah
            </h1>
            <p className="text-sm text-[#6b7280] dark:text-muted-foreground">
              Kelola periode akademik dan kelompokkan tugas serta dokumen kuliahmu.
            </p>
          </div>
          <SemesterSection userId={userId} />
          <CourseSection userId={userId} />
        </div>
      </main>
    </WorkspaceShell>
  );
}
