export interface ExportTaskRecord {
  id: string;
  judul: string;
  kuadran: string;
  status?: string;
  selesai: boolean;
  tenggat?: string | null;
  estimasiMenit?: number | null;
  aturanUlang?: string | null;
  prasyaratTugasId?: string | null;
  matkulId?: string | null;
}

export interface ExportAgendaRecord {
  id: string;
  matkulId: string | null;
  judul: string;
  jenis: string;
  mulaiPada: string;
  selesaiPada: string;
}

export interface ExportSemesterRecord {
  id: string;
  nama: string;
  tanggalMulai: string;
  tanggalSelesai: string;
  aktif: boolean;
}

export interface ExportCourseRecord {
  id: string;
  semesterId: string | null;
  kode: string | null;
  nama: string;
}

export interface ExportDocumentRecord {
  id: string;
  namaFile: string;
  kategori: string;
  statusProses: string;
  jumlahHalaman: number | null;
  versi: number;
  ringkasan: string | null;
  diarsipkan: boolean;
  dibuatPada: string | null;
}

export interface ExportActivityRecord {
  id: string;
  aksi: string;
  entitasJenis: string;
  entitasId: string | null;
  ringkasan: string;
  dibuatPada: string;
}

export interface PortableExportBundle {
  exportedAt: string;
  app: "PahaMIn";
  user: {
    email: string;
    displayName: string;
  };
  semesters: ExportSemesterRecord[];
  courses: ExportCourseRecord[];
  tasks: ExportTaskRecord[];
  agendas: ExportAgendaRecord[];
  documents: ExportDocumentRecord[];
  activities: ExportActivityRecord[];
}

export function escapeCsvCell(
  value: string | number | boolean | null | undefined
): string {
  if (value === null || value === undefined) {
    return "";
  }
  const str = String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildPortableJsonExport(bundle: PortableExportBundle): string {
  return JSON.stringify(
    {
      exportedAt: bundle.exportedAt,
      app: bundle.app,
      user: {
        email: bundle.user.email,
        displayName: bundle.user.displayName,
      },
      semesters: bundle.semesters,
      courses: bundle.courses,
      tasks: bundle.tasks,
      agendas: bundle.agendas,
      documents: bundle.documents.map((doc) => ({
        id: doc.id,
        namaFile: doc.namaFile,
        kategori: doc.kategori,
        statusProses: doc.statusProses,
        jumlahHalaman: doc.jumlahHalaman,
        versi: doc.versi,
        ringkasan: doc.ringkasan,
        diarsipkan: doc.diarsipkan,
        dibuatPada: doc.dibuatPada,
      })),
      activities: bundle.activities,
    },
    null,
    2
  );
}

export function buildPortableCsvExport(bundle: PortableExportBundle): string {
  const rows: string[] = [
    "Tipe,ID,Judul_Atau_Nama,Status_Atau_Jenis,Tanggal_Atau_Tenggat,Estimasi_Menit,Detail_Ringkas",
  ];

  for (const task of bundle.tasks) {
    rows.push(
      [
        "tugas",
        task.id,
        task.judul,
        `${task.status ?? (task.selesai ? "DONE" : "TODO")} (${task.kuadran})`,
        task.tenggat ?? "",
        task.estimasiMenit ?? "",
        task.aturanUlang ? `Ulang: ${task.aturanUlang}` : "",
      ]
        .map(escapeCsvCell)
        .join(",")
    );
  }

  for (const agenda of bundle.agendas) {
    rows.push(
      [
        "agenda",
        agenda.id,
        agenda.judul,
        agenda.jenis,
        agenda.mulaiPada,
        "",
        `Selesai: ${agenda.selesaiPada}`,
      ]
        .map(escapeCsvCell)
        .join(",")
    );
  }

  for (const doc of bundle.documents) {
    rows.push(
      [
        "dokumen",
        doc.id,
        doc.namaFile,
        `${doc.kategori} · v${doc.versi} · ${doc.statusProses}`,
        doc.dibuatPada ?? "",
        doc.jumlahHalaman ?? "",
        doc.ringkasan ? doc.ringkasan.slice(0, 120) : "",
      ]
        .map(escapeCsvCell)
        .join(",")
    );
  }

  for (const sem of bundle.semesters) {
    rows.push(
      [
        "semester",
        sem.id,
        sem.nama,
        sem.aktif ? "aktif" : "nonaktif",
        `${sem.tanggalMulai}..${sem.tanggalSelesai}`,
        "",
        "",
      ]
        .map(escapeCsvCell)
        .join(",")
    );
  }

  for (const course of bundle.courses) {
    rows.push(
      [
        "mata_kuliah",
        course.id,
        course.nama,
        course.kode ?? "",
        "",
        "",
        course.semesterId ?? "",
      ]
        .map(escapeCsvCell)
        .join(",")
    );
  }

  for (const act of bundle.activities) {
    rows.push(
      [
        "aktivitas",
        act.id,
        act.ringkasan,
        `${act.entitasJenis}:${act.aksi}`,
        act.dibuatPada,
        "",
        act.entitasId ?? "",
      ]
        .map(escapeCsvCell)
        .join(",")
    );
  }

  return rows.join("\n");
}
