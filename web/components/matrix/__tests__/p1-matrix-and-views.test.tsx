import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { AcademicView } from "@/components/academic/academic-view";
import { CourseColorPicker } from "@/components/academic/course-color-picker";
import { TaskCard } from "@/components/matrix/task-card";
import { ProductivityView } from "@/components/productivity/productivity-view";
import { DocumentMetaControls } from "@/components/ruang-paham/document-meta-controls";
import { TaskReviewItem } from "@/components/ruang-paham/task-review-item";
import type { CourseItem, SemesterItem } from "@/lib/schemas/academic";
import type { MatrixTaskItem } from "@/lib/schemas/matrix";

vi.mock("@hello-pangea/dnd", () => ({
  Draggable: ({
    children,
  }: {
    children: (
      provided: { innerRef: () => void; draggableProps: Record<string, unknown>; dragHandleProps: Record<string, unknown> },
      snapshot: { isDragging: boolean }
    ) => ReactNode;
  }) => children({ innerRef: () => {}, draggableProps: {}, dragHandleProps: {} }, { isDragging: false }),
}));

vi.mock("@/components/layout/workspace-shell", () => ({
  WorkspaceShell: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

const SAMPLE_COURSES: CourseItem[] = [
  { id: "c-1", semesterId: "s-1", kode: "IF301", nama: "Basis Data", warna: "#2563EB", ikon: "code" },
];

const SAMPLE_SEMESTERS: SemesterItem[] = [
  { id: "s-1", nama: "Ganjil 2026/2027", tanggalMulai: "2026-09-01", tanggalSelesai: "2027-01-31", aktif: true },
];

describe("P1 component views and controls", () => {
  it("menampilkan Naikkan ke Do dan Sedang Dikerjakan sesuai status tugas Decide (FR-TASK-16)", () => {
    const overdueInProgress: MatrixTaskItem = {
      id: "t-1",
      judul: "Rangkum Modul 5",
      mendesak: false,
      penting: true,
      selesai: false,
      status: "IN_PROGRESS",
      posisi: 0,
      tenggat: "2020-01-01",
      matkulId: "c-1",
      linkedDocIds: ["d-1"],
    };

    const htmlActive = renderToStaticMarkup(
      <TaskCard
        task={overdueInProgress}
        index={0}
        quadrantKey="DECIDE"
        course={SAMPLE_COURSES[0]}
        onToggleDone={vi.fn()}
        onSetStatus={vi.fn()}
        onEscalateDo={vi.fn()}
        onRequestEdit={vi.fn()}
        onRequestDelete={vi.fn()}
      />
    );
    expect(htmlActive).toContain("Naikkan ke Do");
    expect(htmlActive).toContain("Sedang Dikerjakan");
    expect(htmlActive).toContain("Basis Data");
    expect(htmlActive).toContain("1 materi");

    const htmlDone = renderToStaticMarkup(
      <TaskCard
        task={{ ...overdueInProgress, selesai: true, status: "DONE" }}
        index={0}
        quadrantKey="DECIDE"
        onToggleDone={vi.fn()}
        onEscalateDo={vi.fn()}
        onRequestEdit={vi.fn()}
        onRequestDelete={vi.fn()}
      />
    );
    expect(htmlDone).not.toContain("Naikkan ke Do");

    const htmlDelete = renderToStaticMarkup(
      <TaskCard
        task={overdueInProgress}
        index={0}
        quadrantKey="DELETE"
        onToggleDone={vi.fn()}
        onEscalateDo={vi.fn()}
        onRequestEdit={vi.fn()}
        onRequestDelete={vi.fn()}
      />
    );
    expect(htmlDelete).not.toContain("Naikkan ke Do");
  });

  it("menampilkan kontrol ekstraksi tugas & arsip dokumen serta badge review PDF (FR-DOC-13/14, FR-AI-01)", () => {
    const readyHtml = renderToStaticMarkup(
      <DocumentMetaControls
        category="silabus"
        matkulId="c-1"
        archived={false}
        isReady={true}
        extractingTasks={false}
        courses={SAMPLE_COURSES}
        onUpdateMeta={vi.fn()}
        onToggleArchive={vi.fn()}
        onExtractTasks={vi.fn()}
      />
    );
    expect(readyHtml).toContain("Ekstrak Tugas &amp; Jadwal");
    expect(readyHtml).toContain("Arsipkan");

    const archivedHtml = renderToStaticMarkup(
      <DocumentMetaControls
        category="silabus"
        matkulId="c-1"
        archived={true}
        isReady={true}
        extractingTasks={false}
        courses={SAMPLE_COURSES}
        onUpdateMeta={vi.fn()}
        onToggleArchive={vi.fn()}
        onExtractTasks={vi.fn()}
      />
    );
    expect(archivedHtml).not.toContain("Ekstrak Tugas &amp; Jadwal");
    expect(archivedHtml).toContain("Pulihkan");

    const reviewHtml = renderToStaticMarkup(
      <TaskReviewItem
        item={{ clientId: "d-1", title: "UTS Basis Data", quadrant: "DO", deadline: "2026-10-12", sourcePage: 3, kind: "exam" }}
        autoFocus={false}
        disabled={false}
        onFocused={vi.fn()}
        onChangeTitle={vi.fn()}
        onChangeQuadrant={vi.fn()}
        onChangeDeadline={vi.fn()}
        onApplySuggestion={vi.fn()}
        onRemove={vi.fn()}
      />
    );
    expect(reviewHtml).toContain("Ujian / Evaluasi");
    expect(reviewHtml).toContain("Sumber Hal. 3");
  });

  it("merender halaman Produktivitas dan Semester & Mata Kuliah (FR-PROD-01, FR-ACAD-01/02)", () => {
    const prodHtml = renderToStaticMarkup(
      <ProductivityView
        userEmail="mhs@pahamin.id"
        displayName="Mahasiswa"
        initialSemesters={SAMPLE_SEMESTERS}
        initialCourses={SAMPLE_COURSES}
        initialDocuments={[]}
        initialTasks={[
          { id: "p-1", judul: "Kuis Basis Data", mendesak: true, penting: true, selesai: true, status: "DONE", posisi: 0, tenggat: "2026-12-28", selesaiPada: "2026-12-26T10:00:00.000Z", matkulId: "c-1" },
        ]}
      />
    );
    expect(prodHtml).toContain("Rekap Produktivitas");

    const acadHtml = renderToStaticMarkup(
      <AcademicView
        userId="demo-user"
        userEmail="mhs@pahamin.id"
        displayName="Mahasiswa"
        initialSemesters={SAMPLE_SEMESTERS}
        initialCourses={SAMPLE_COURSES}
        initialDocuments={[]}
      />
    );
    expect(acadHtml).toContain("Semester &amp; Mata Kuliah");

    const colorPickerHtml = renderToStaticMarkup(
      <CourseColorPicker value="#2563EB" onChange={vi.fn()} />
    );
    expect(colorPickerHtml).toContain("Warna (Biru)");
    expect(colorPickerHtml).toContain('role="radiogroup"');
    expect(colorPickerHtml).toContain("Pilih warna Biru (#2563EB)");
    expect(colorPickerHtml).toContain("Pilih warna Hijau (#059669)");
    expect(colorPickerHtml).toContain("Pilih warna Sian (#0891B2)");
    expect(colorPickerHtml).toContain("bg-[#2563EB]");

    const updatingCardHtml = renderToStaticMarkup(
      <TaskCard
        task={{ id: "t-busy", judul: "Sinkronisasi Tugas", mendesak: true, penting: true, selesai: false, status: "TODO", posisi: 0 }}
        index={0}
        quadrantKey="DO"
        isUpdating={true}
        onToggleDone={vi.fn()}
        onRequestEdit={vi.fn()}
        onRequestDelete={vi.fn()}
      />
    );
    expect(updatingCardHtml).toContain("disabled");
  });
});
