import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ActivityExportView } from "@/components/activity/activity-export-view";
import { CalendarAgendaDialog } from "@/components/calendar/calendar-agenda-dialog";
import { CalendarView } from "@/components/calendar/calendar-view";
import { SidebarDocFilters } from "@/components/layout/sidebar-doc-filters";
import { TaskCardMetaRow } from "@/components/matrix/task-card-meta";
import { WeeklyWorkloadCard } from "@/components/productivity/weekly-workload-card";
import { ChatMessageList } from "@/components/ruang-paham/chat-message-list";
import { toJakartaIsoDate } from "@/lib/schemas/calendar";

vi.mock("next/navigation", () => ({
  usePathname: () => "/kalender",
  useRouter: () => ({ replace: vi.fn(), push: vi.fn(), refresh: vi.fn() }),
}));

describe("P2 UI views and badges", () => {
  it("CalendarView merender grid bulan dan peringatan beban dekat ujian", () => {
    const todayIso = toJakartaIsoDate(new Date()) ?? "2026-10-12";
    const html = renderToStaticMarkup(
      <CalendarView
        userId="user-1"
        userEmail="mhs@pahamin.id"
        displayName="Budi"
        initialAgendas={[
          {
            id: "a1",
            matkulId: null,
            judul: "UTS Basis Data",
            jenis: "uts",
            mulaiPada: `${todayIso}T09:00:00+07:00`,
            selesaiPada: `${todayIso}T11:00:00+07:00`,
          },
        ]}
        initialTasks={[
          { id: "t1", judul: "T1", mendesak: true, penting: true, selesai: false, status: "TODO", posisi: 0, tenggat: todayIso, estimasiMenit: 60 },
          { id: "t2", judul: "T2", mendesak: true, penting: true, selesai: false, status: "TODO", posisi: 1, tenggat: todayIso, estimasiMenit: 60 },
          { id: "t3", judul: "T3", mendesak: true, penting: true, selesai: false, status: "TODO", posisi: 2, tenggat: todayIso, estimasiMenit: 60 },
        ]}
        initialSemesters={[]}
        initialCourses={[]}
        initialDocuments={[]}
      />
    );
    expect(html).toContain("Kalender Akademik");
    expect(html).toContain("UTS Basis Data");
    expect(html).toContain("Padat &amp; Dekat Ujian (3 tugas)");
    expect(html).toContain("h-dvh");
    expect(html).toContain("min-h-0 flex-1 overflow-y-auto");
    expect(html).not.toContain("h-screen");

    const hariIniIdx = html.indexOf(">Hari Ini<");
    const prevIdx = html.indexOf('aria-label="Bulan sebelumnya"');
    const nextIdx = html.indexOf('aria-label="Bulan berikutnya"');
    expect(hariIniIdx).toBeGreaterThan(-1);
    expect(prevIdx).toBeGreaterThan(hariIniIdx);
    expect(nextIdx).toBeGreaterThan(prevIdx);

    const sidebarFilterHtml = renderToStaticMarkup(<SidebarDocFilters />);
    expect(sidebarFilterHtml).toContain("Semua Kategori");
    expect(sidebarFilterHtml).not.toContain("<select");

    const dialogHtml = renderToStaticMarkup(
      <CalendarAgendaDialog
        open={false}
        userId="user-1"
        selectedDate="2026-12-26"
        editingAgenda={null}
        courses={[]}
        onOpenChange={vi.fn()}
      />
    );
    expect(dialogHtml).not.toContain("<select");
  });

  it("WeeklyWorkloadCard menampilkan ringkasan 7 hari dan peringatan overload", () => {
    const html = renderToStaticMarkup(
      <WeeklyWorkloadCard
        courseMap={new Map([["c1", { id: "c1", semesterId: null, kode: "IF301", nama: "Basis Data", warna: "#2563EB", ikon: "book" }]])}
        summary={{
          startIso: "2026-10-12",
          endIso: "2026-10-18",
          activeTasksInWindow: 4,
          totalEstimatedMinutes: 1260,
          unestimatedTaskCount: 1,
          nearExamWarning: true,
          overloadWarning: true,
          byQuadrant: {
            DO: { key: "DO", taskCount: 2, totalMinutes: 900 },
            DECIDE: { key: "DECIDE", taskCount: 2, totalMinutes: 360 },
            DELEGATE: { key: "DELEGATE", taskCount: 0, totalMinutes: 0 },
            DELETE: { key: "DELETE", taskCount: 0, totalMinutes: 0 },
          },
          byCourse: [{ key: "c1", taskCount: 4, totalMinutes: 1260 }],
        }}
      />
    );
    expect(html).toContain("Analisis Beban Tugas Mingguan (7 Hari)");
    expect(html).toContain("Beban Minggu Ini Padat");
    expect(html).toContain("Basis Data");
    expect(html).toContain("2 tugas (15 jam)");

    const zeroMinutesHtml = renderToStaticMarkup(
      <WeeklyWorkloadCard
        courseMap={new Map()}
        summary={{
          startIso: "2026-12-26",
          endIso: "2027-01-01",
          activeTasksInWindow: 2,
          totalEstimatedMinutes: 0,
          unestimatedTaskCount: 2,
          nearExamWarning: false,
          overloadWarning: false,
          byQuadrant: {
            DO: { key: "DO", taskCount: 2, totalMinutes: 0 },
            DECIDE: { key: "DECIDE", taskCount: 0, totalMinutes: 0 },
            DELEGATE: { key: "DELEGATE", taskCount: 0, totalMinutes: 0 },
            DELETE: { key: "DELETE", taskCount: 0, totalMinutes: 0 },
          },
          byCourse: [],
        }}
      />
    );
    expect(zeroMinutesHtml).toContain("Belum diisi");
    expect(zeroMinutesHtml).toContain("2 tugas");
    expect(zeroMinutesHtml).not.toContain("0 menit");
  });

  it("ActivityExportView merender tombol ekspor JSON/CSV dan riwayat aktivitas", () => {
    const html = renderToStaticMarkup(
      <ActivityExportView
        bundle={{
          exportedAt: "2026-10-12T08:00:00.000Z",
          app: "PahaMIn",
          user: { email: "mhs@pahamin.id", displayName: "Budi" },
          semesters: [],
          courses: [],
          tasks: [],
          agendas: [],
          documents: [],
          activities: [
            {
              id: "act-1",
              aksi: "buat_tugas",
              entitasJenis: "tugas",
              entitasId: "t1",
              ringkasan: 'Menambah tugas "Latihan SQL"',
              dibuatPada: "2026-10-12T08:00:00.000Z",
            },
          ],
        }}
        initialDocuments={[]}
      />
    );
    expect(html).toContain("Unduh JSON");
    expect(html).toContain("Unduh CSV");
    expect(html).toContain("Latihan SQL");
  });

  it("ChatMessageList menandai pesan versi dokumen terdahulu dan TaskCardMetaRow menampilkan meta P2", () => {
    const chatHtml = renderToStaticMarkup(
      <ChatMessageList
        messages={[
          { id: "m1", role: "user", content: "Apa definisi BCNF?", docVersion: 1 },
          { id: "m2", role: "assistant", content: "BCNF versi awal.", docVersion: 1 },
          { id: "m3", role: "assistant", content: "BCNF adalah bentuk normal lanjut.", docVersion: 2 },
        ]}
        activeDocVersion={2}
        loading={false}
        hasOlderMessages={false}
        loadingOlderMessages={false}
        onLoadOlder={() => {}}
        onRegenerate={() => {}}
      />
    );
    expect(chatHtml).toContain("Riwayat Versi v1");

    const metaHtml = renderToStaticMarkup(
      <TaskCardMetaRow
        taskId="t2"
        status="TODO"
        showDeadline={false}
        deadlineBadge={null}
        canEscalate={false}
        course={null}
        linkedDocIds={[]}
        estimasiMenit={60}
        aturanUlang={{ frekuensi: "mingguan", interval: 1 }}
        blockedByTitle="Baca Bab 1"
      />
    );
    expect(metaHtml).toContain("Menunggu: Baca Bab 1");
    expect(metaHtml).toContain("60 mnt");
    expect(metaHtml).toContain("Mingguan");
  });
});
