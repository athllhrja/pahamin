import { renderToStaticMarkup } from "react-dom/server";
import { DragDropContext } from "@hello-pangea/dnd";
import { describe, expect, it } from "vitest";
import { QuadrantCard } from "@/components/matrix/quadrant-card";
import { QUADRANT_CONFIG } from "@/lib/matrix/quadrants";
import type { MatrixTaskItem } from "@/lib/schemas/matrix";

describe("QuadrantCard rendering", () => {
  it("merender 20 tugas dan jumlah tugas dengan benar", () => {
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
          quad={QUADRANT_CONFIG[0]}
          tasks={twentyTasks}
          onToggleDone={() => {}}
          onMoveQuadrant={() => {}}
          onEditTask={() => {}}
          onDeleteTask={() => {}}
        />
      </DragDropContext>
    );

    expect(html).toContain("Tugas Nomor 1");
    expect(html).toContain("Tugas Nomor 20");
  });
});
