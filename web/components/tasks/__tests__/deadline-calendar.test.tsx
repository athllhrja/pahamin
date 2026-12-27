import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  addDaysIso,
  buildMonthCells,
  formatIndonesianDate,
} from "@/components/tasks/calendar-grid";
import { DeadlineCalendar } from "@/components/tasks/deadline-calendar";
import { DeadlinePicker } from "@/components/tasks/deadline-picker";

describe("DeadlineCalendar & calendar-grid", () => {
  it("membangun grid 42 hari dimulai dari Senin pada kalender Desember 2026", () => {
    const cells = buildMonthCells(2026, 11, new Date(2026, 11, 25));

    expect(cells).toHaveLength(42);
    expect(cells[0]?.iso).toBe("2026-11-30");
    expect(cells[0]?.inCurrentMonth).toBe(false);
    expect(cells.find((cell) => cell.iso === "2026-12-25")?.isToday).toBe(true);
    expect(addDaysIso(1, new Date(2026, 11, 31))).toBe("2027-01-01");
  });

  it("merender kalender klik dengan pintasan cepat serta pemilih bulan dan tahun", () => {
    const htmlWithValue = renderToStaticMarkup(
      <DeadlineCalendar
        value="2026-12-25"
        onSelect={() => {}}
        onClear={() => {}}
      />
    );

    expect(htmlWithValue).toContain("Hari ini");
    expect(htmlWithValue).toContain("Besok");
    expect(htmlWithValue).toContain("+7 Hari");
    expect(htmlWithValue).toContain("Desember");
    expect(htmlWithValue).toContain("2026");
    expect(htmlWithValue).toContain("Hapus tanggal");
    expect(htmlWithValue).not.toContain('type="date"');

    const htmlEmpty = renderToStaticMarkup(
      <DeadlineCalendar value={null} onSelect={() => {}} onClear={() => {}} />
    );
    expect(htmlEmpty).not.toContain("Hapus tanggal");
  });

  it("merender tombol pemicu DeadlinePicker dengan label default atau tenggat", () => {
    const emptyHtml = renderToStaticMarkup(
      <DeadlinePicker value={null} onChange={() => {}} />
    );
    const filledHtml = renderToStaticMarkup(
      <DeadlinePicker value="2027-01-15" onChange={() => {}} />
    );

    expect(emptyHtml).toContain("Tenggat");
    expect(filledHtml).not.toContain(">Tenggat<");
  });

  it("mendukung mode kalender semester tanpa preset cepat, anchorDate, dan format tanggal Indonesia", () => {
    expect(formatIndonesianDate("2027-02-10")).toBe("10 Feb 2027");
    expect(formatIndonesianDate("2027-05-25")).toBe("25 Mei 2027");
    expect(formatIndonesianDate("")).toBe("");

    const semesterCalHtml = renderToStaticMarkup(
      <DeadlineCalendar
        value={null}
        anchorDate="2027-05-01"
        showPresets={false}
        onSelect={() => {}}
        onClear={() => {}}
      />
    );
    expect(semesterCalHtml).not.toContain("Hari ini");
    expect(semesterCalHtml).not.toContain("+7 Hari");
    expect(semesterCalHtml).toContain("Mei");
    expect(semesterCalHtml).toContain("2027");
  });
});
