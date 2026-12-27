import "server-only";

import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import type {
  AdminFeedback,
  AdminFilter,
  AdminMaintenance,
  AdminMonitoring,
  AdminStatus,
  AdminUser,
} from "@/lib/schemas/admin";
import type { RegisterInput } from "@/lib/schemas/auth";

export const DEMO_COOKIE = "pahamin-admin-demo";
const SESSION_SECONDS = 3600;
const globalDemo = globalThis as unknown as {
  __pahaminAdminDemoSessions?: Map<string, number>;
  __pahaminAdminDemoMaintenance?: AdminMaintenance;
};
const sessions =
  globalDemo.__pahaminAdminDemoSessions ??
  (globalDemo.__pahaminAdminDemoSessions = new Map<string, number>());
const users: (AdminUser & { selesai: number; pdfSiap: number })[] = [
  {
    id: randomUUID(),
    nama: "Dina",
    email: "dina@example.org",
    terdaftar: "2026-12-01",
    tugas: 5,
    selesai: 3,
    dokumen: 2,
    pdfSiap: 2,
  },
  {
    id: randomUUID(),
    nama: "Raka",
    email: "raka@example.org",
    terdaftar: "2026-12-05",
    tugas: 3,
    selesai: 2,
    dokumen: 1,
    pdfSiap: 0,
  },
];
const reports: (AdminFeedback & { userId: string })[] = [
  {
    id: randomUUID(),
    userId: users[0].id,
    jenis: "bug",
    isi: "Tenggat tugas tidak muncul setelah disimpan.",
    status: "baru",
    dibuat_pada: "2026-12-24",
  },
  {
    id: randomUUID(),
    userId: users[1].id,
    jenis: "feedback",
    isi: "Tambahkan pilihan untuk mengurutkan tugas berdasarkan tenggat.",
    status: "diproses",
    dibuat_pada: "2026-12-23",
  },
];

const maintenanceState: AdminMaintenance =
  globalDemo.__pahaminAdminDemoMaintenance ??
  (globalDemo.__pahaminAdminDemoMaintenance = {
    aktif: false,
    pesan:
      "PahaMIn sedang dalam pemeliharaan terjadwal. Silakan coba beberapa saat lagi.",
    diperbarui_pada: "2026-12-27T09:00:00.000Z",
  });

export function demoPassword() {
  if (
    process.env.NODE_ENV !== "development" ||
    process.env.PAHAMIN_ADMIN_EMAIL?.trim()
  ) {
    return;
  }
  return process.env.PAHAMIN_ADMIN_DEMO_PASSWORD;
}

export async function startDemoSession() {
  const token = randomUUID();
  sessions.set(token, Date.now() + SESSION_SECONDS * 1000);
  (await cookies()).set(DEMO_COOKIE, token, {
    httpOnly: true,
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
}

export async function endDemoSession() {
  const store = await cookies();
  const token = store.get(DEMO_COOKIE)?.value;
  if (token) sessions.delete(token);
  store.set(DEMO_COOKIE, "", { path: "/", maxAge: 0 });
}

export function hasValidDemoToken(token?: string): boolean {
  if (!demoPassword() || !token) return false;
  const expires = sessions.get(token);
  if (expires && expires > Date.now()) return true;
  sessions.delete(token);
  return false;
}

export async function hasDemoSession() {
  return hasValidDemoToken((await cookies()).get(DEMO_COOKIE)?.value);
}

export function demoData(filter: AdminFilter) {
  const search = filter.cari.toLowerCase();
  return {
    summary: {
      pengguna: users.length,
      tugas: users.reduce((total, user) => total + user.tugas, 0),
      selesai: users.reduce((total, user) => total + user.selesai, 0),
      pdfSiap: users.reduce((total, user) => total + user.pdfSiap, 0),
      pdfGagal: users.reduce(
        (total, user) => total + user.dokumen - user.pdfSiap,
        0
      ),
      bugTerbuka: reports.filter(
        (report) => report.jenis === "bug" && report.status !== "selesai"
      ).length,
    },
    users: users.filter((user) =>
      [user.nama, user.email].some((value) =>
        value?.toLowerCase().includes(search)
      )
    ),
    reports: reports.filter(
      (report) =>
        (!filter.jenis || report.jenis === filter.jenis) &&
        (!filter.tanggal || report.dibuat_pada === filter.tanggal)
    ),
  };
}

export function addDemoUser({ fullName, email }: RegisterInput) {
  if (
    users.some((user) => user.email?.toLowerCase() === email.toLowerCase())
  ) {
    return "Email sudah terdaftar.";
  }
  users.unshift({
    id: randomUUID(),
    nama: fullName,
    email,
    terdaftar: new Date().toISOString(),
    tugas: 0,
    selesai: 0,
    dokumen: 0,
    pdfSiap: 0,
  });
  return null;
}

export function deleteDemoUser(id: string) {
  const index = users.findIndex((user) => user.id === id);
  if (index === -1) return "Pengguna tidak ditemukan.";
  users.splice(index, 1);
  for (let position = reports.length - 1; position >= 0; position--) {
    if (reports[position].userId === id) reports.splice(position, 1);
  }
  return null;
}

export function updateDemoStatus(id: string, status: AdminStatus) {
  const report = reports.find((item) => item.id === id);
  if (!report) return "Laporan tidak ditemukan.";
  report.status = status;
  return null;
}

export function demoMonitoring(): AdminMonitoring {
  return {
    pdfErrors: [{ kode: "NO_TEXT", jumlah: 1 }],
    totalChat: 24,
    insufficientChat: 3,
    totalUkuranPdf: 3_670_016,
    totalPotongan: 42,
  };
}

export function getDemoMaintenance(): AdminMaintenance {
  return { ...maintenanceState };
}

export function updateDemoMaintenance(
  aktif: boolean,
  pesan: string
): AdminMaintenance {
  maintenanceState.aktif = aktif;
  maintenanceState.pesan = pesan;
  maintenanceState.diperbarui_pada = new Date().toISOString();
  return { ...maintenanceState };
}
