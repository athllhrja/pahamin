import { renderToStaticMarkup } from "react-dom/server";
import { DragDropContext } from "@hello-pangea/dnd";
import { describe, expect, it } from "vitest";
import { MatrixToolbar } from "@/components/matrix/matrix-toolbar";
import { QuadrantCard } from "@/components/matrix/quadrant-card";
import {
  QUADRANT_CONFIG,
  groupMatrixTasksByQuadrant,
} from "@/components/matrix/quadrant-config";
import type { MatrixTaskItem } from "@/lib/schemas/matrix";

describe("QuadrantCard internal scroll layout", () => {
  it("menjaga header tetap shrink-0 dan daftar 20 tugas scrollable dengan min-h-0 dan overflow-y-auto", () => {
    const twentyTasks: MatrixTaskItem[] = Array.from({ length: 20 }, (_, i) => ({
      id: `task-${i + 1}`,
      judul: `Tugas Nomor ${i + 1}`,
      mendesak: true,
      penting: true,
      selesai: false,
      posisi: i,
      tenggat: null,
    }));

    const html = renderToStaticMarkup(
      <DragDropContext onDragEnd={() => {}}>
        <QuadrantCard
          meta={QUADRANT_CONFIG[0]}
          tasks={twentyTasks}
          onToggleDone={() => {}}
          onRequestEdit={() => {}}
          onRequestDelete={() => {}}
        />
      </DragDropContext>
    );

    expect(html).toContain("min-h-0");
    expect(html).toContain("overflow-hidden");
    expect(html).toContain("shrink-0");
    expect(html).toContain("overflow-y-auto");
    expect(html).toContain("20 Tasks");
    expect(html).toContain("Tugas Nomor 20");
  });

  it("menonaktifkan overflow-y-auto saat kuadran kosong agar tidak muncul scrollbar", () => {
    const html = renderToStaticMarkup(
      <DragDropContext onDragEnd={() => {}}>
        <QuadrantCard
          meta={QUADRANT_CONFIG[0]}
          tasks={[]}
          onToggleDone={() => {}}
          onRequestEdit={() => {}}
          onRequestDelete={() => {}}
        />
      </DragDropContext>
    );

    expect(html).toContain("0 Tasks");
    expect(html).toContain("Seret tugas ke sini atau tambahkan di bawah");
    expect(html).not.toContain("overflow-y-auto");
  });

  it("merender drag handle sebagai button dan menampilkan kontrol saat focus-within", () => {
    const sampleTask: MatrixTaskItem = {
      id: "task-1",
      judul: "Susun Makalah",
      mendesak: true,
      penting: true,
      selesai: false,
      posisi: 0,
      tenggat: null,
    };

    const html = renderToStaticMarkup(
      <DragDropContext onDragEnd={() => {}}>
        <QuadrantCard
          meta={QUADRANT_CONFIG[0]}
          tasks={[sampleTask]}
          onToggleDone={() => {}}
          onRequestEdit={() => {}}
          onRequestDelete={() => {}}
        />
      </DragDropContext>
    );

    expect(html).toContain('<button type="button"');
    expect(html).toContain('aria-label="Seret tugas Susun Makalah"');
    expect(html).toContain("md:group-focus-within:opacity-100");
    expect(html).toContain("focus-visible:opacity-100");
    expect(html).toContain("tabular-nums");
  });

  it("mengelompokkan serta memfilter tugas berdasarkan pencarian dan status", () => {
    const sampleTasks: MatrixTaskItem[] = [
      {
        id: "t-2",
        judul: "Review Bab 2",
        mendesak: true,
        penting: true,
        selesai: false,
        posisi: 2,
        tenggat: null,
      },
      {
        id: "t-1",
        judul: "Review Bab 1",
        mendesak: true,
        penting: true,
        selesai: true,
        posisi: 1,
        tenggat: null,
      },
      {
        id: "t-3",
        judul: "Beli Buku",
        mendesak: false,
        penting: true,
        selesai: false,
        posisi: 0,
        tenggat: null,
      },
    ];

    const grouped = groupMatrixTasksByQuadrant(sampleTasks, "review", "active");
    expect(grouped.DO.map((t) => t.id)).toEqual(["t-2"]);
    expect(grouped.DECIDE).toHaveLength(0);
  });

  it("merender aria-pressed dan tabular-nums pada MatrixToolbar", () => {
    const html = renderToStaticMarkup(
      <MatrixToolbar
        searchQuery=""
        statusFilter="active"
        completedCount={2}
        totalCount={5}
        onChangeSearch={() => {}}
        onChangeFilter={() => {}}
      />
    );

    expect(html).toContain('role="group"');
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain("tabular-nums");
    expect(html).toContain("2/5 selesai");
  });
});
