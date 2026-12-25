import { renderToStaticMarkup } from "react-dom/server";
import { DragDropContext } from "@hello-pangea/dnd";
import { describe, expect, it } from "vitest";
import { QuadrantCard } from "@/components/matrix/quadrant-card";
import { QUADRANT_CONFIG } from "@/components/matrix/quadrant-config";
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
});
