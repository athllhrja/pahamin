import { Suspense } from "react";
import {
  CheckCircle2,
  FileCheck,
  FileWarning,
  ListTodo,
  MessageSquareWarning,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type {
  AdminFeedback,
  AdminMonitoring,
  AdminSummary,
  AdminUser,
} from "@/lib/schemas/admin";
import { cn } from "@/lib/utils";
import { AdminMonitoringSection } from "./AdminMonitoring";
import { LlmLimitsSkeleton } from "./AdminSkeletons";
import { FeedbackStatus } from "./FeedbackStatus";
import { LlmLimits } from "./LlmLimits";
import { DeleteUser } from "./UserActions";

const DATE_FORMAT = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
  timeZone: "Asia/Jakarta",
});

const CARD_DELAYS = [
  "",
  "ui-enter-delay-1",
  "ui-enter-delay-2",
  "ui-enter-delay-3",
  "ui-enter-delay-1",
  "ui-enter-delay-2",
] as const;

export function SummaryPanel({
  summary,
  monitoring = null,
  token,
  isDemo = false,
}: {
  summary: AdminSummary;
  monitoring?: AdminMonitoring | null;
  token?: string;
  isDemo?: boolean;
}) {
  const metrics = [
    { label: "Pengguna terdaftar", value: summary.pengguna, icon: Users },
    { label: "Tugas dibuat", value: summary.tugas, icon: ListTodo },
    { label: "Tugas selesai", value: summary.selesai, icon: CheckCircle2 },
    { label: "PDF berhasil diproses", value: summary.pdfSiap, icon: FileCheck },
    { label: "PDF gagal diproses", value: summary.pdfGagal, icon: FileWarning },
    {
      label: "Bug belum selesai",
      value: summary.bugTerbuka,
      icon: MessageSquareWarning,
    },
  ];
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {metrics.map(({ icon: Icon, label, value }, index) => (
          <Card
            key={label}
            className={cn(
              "ui-enter gap-4 p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md",
              CARD_DELAYS[index % CARD_DELAYS.length]
            )}
          >
            <div className="flex items-center gap-3 font-medium text-muted-foreground">
              <Icon className="size-5 text-[#2563eb]" />
              {label}
            </div>
            <strong className="text-3xl tracking-tight">
              {value.toLocaleString("id-ID")}
            </strong>
          </Card>
        ))}
      </div>
      <Suspense fallback={<LlmLimitsSkeleton />}>
        <LlmLimits token={token} />
      </Suspense>
      <Suspense fallback={<LlmLimitsSkeleton />}>
        <AdminMonitoringSection monitoring={monitoring} isDemo={isDemo} />
      </Suspense>
    </>
  );
}

export function UsersPanel({ users }: { users: AdminUser[] }) {
  if (!users.length) {
    return (
      <p className="ui-enter text-muted-foreground">
        Pengguna tidak ditemukan.
      </p>
    );
  }
  return (
    <Card className="ui-enter overflow-hidden py-0 shadow-sm">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="px-5">Pengguna</TableHead>
            <TableHead>Tanggal daftar</TableHead>
            <TableHead>Tugas</TableHead>
            <TableHead>Dokumen</TableHead>
            <TableHead>Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => (
            <TableRow
              key={user.id}
              className="transition-colors duration-150 hover:bg-muted/40"
            >
              <TableCell className="px-5 py-4">
                <p className="font-semibold">{user.nama || "Tanpa nama"}</p>
                <p className="text-muted-foreground">{user.email || "—"}</p>
              </TableCell>
              <TableCell>{DATE_FORMAT.format(new Date(user.terdaftar))}</TableCell>
              <TableCell>{user.tugas}</TableCell>
              <TableCell>{user.dokumen}</TableCell>
              <TableCell>
                {user.isAdmin ? (
                  <Badge variant="secondary">Admin</Badge>
                ) : (
                  <DeleteUser user={user} />
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}

export function FeedbackPanel({ reports }: { reports: AdminFeedback[] }) {
  if (!reports.length) {
    return (
      <p className="ui-enter text-muted-foreground">
        Belum ada laporan yang sesuai.
      </p>
    );
  }
  return (
    <div className="grid gap-4">
      {reports.map((report, index) => (
        <Card
          key={report.id}
          className={cn(
            "ui-enter gap-3 p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md",
            CARD_DELAYS[index % CARD_DELAYS.length]
          )}
        >
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant={report.jenis === "bug" ? "destructive" : "secondary"}>
              {report.jenis === "bug" ? "Bug" : "Saran"}
            </Badge>
            <time
              dateTime={report.dibuat_pada}
              className="mr-auto text-muted-foreground"
            >
              {DATE_FORMAT.format(new Date(report.dibuat_pada))}
            </time>
            <FeedbackStatus key={report.status} report={report} />
          </div>
          <p className="leading-relaxed break-words whitespace-pre-wrap">
            {report.isi}
          </p>
        </Card>
      ))}
    </div>
  );
}
