import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminFilters } from "@/components/admin/AdminFilters";
import {
  FeedbackPanel,
  SummaryPanel,
  UsersPanel,
} from "@/components/admin/AdminPanels";
import { MaintenancePanel } from "@/components/admin/MaintenancePanel";
import {
  demoData,
  demoMonitoring,
  getDemoMaintenance,
  hasDemoSession,
} from "@/lib/admin/demo";
import { FALLBACK_MAINTENANCE } from "@/lib/admin/maintenance";
import {
  adminFeedbacksSchema,
  adminMaintenanceSchema,
  adminMonitoringSchema,
  adminSummarySchema,
  adminUsersSchema,
  type AdminFilter,
} from "@/lib/schemas/admin";
import { getAdminSession } from "@/lib/supabase/admin";

const PAGE_SIZE = 20;

export function pageLink(filter: AdminFilter, page: number) {
  const params = new URLSearchParams({
    menu: filter.menu,
    halaman: String(page),
  });
  if (filter.cari) params.set("cari", filter.cari);
  if (filter.jenis) params.set("jenis", filter.jenis);
  if (filter.tanggal) params.set("tanggal", filter.tanggal);
  return `/admin?${params}`;
}

function PaginationNav({
  filter,
  hasNext,
}: {
  filter: AdminFilter;
  hasNext: boolean;
}) {
  if (filter.halaman <= 1 && !hasNext) return null;
  return (
    <nav
      aria-label="Halaman"
      className="ui-enter flex items-center gap-4 text-sm font-medium"
    >
      {filter.halaman > 1 && (
        <Link
          href={pageLink(filter, filter.halaman - 1)}
          className="transition-colors hover:text-[#2563eb]"
        >
          Sebelumnya
        </Link>
      )}
      <span className="text-muted-foreground">Halaman {filter.halaman}</span>
      {hasNext && (
        <Link
          href={pageLink(filter, filter.halaman + 1)}
          className="transition-colors hover:text-[#2563eb]"
        >
          Berikutnya
        </Link>
      )}
    </nav>
  );
}

function AdminErrorAlert() {
  return (
    <p role="alert" className="ui-pop">
      Data gagal dimuat. Muat ulang halaman untuk mencoba lagi.
    </p>
  );
}

export async function AdminContent({ filter }: { filter: AdminFilter }) {
  if (await hasDemoSession()) {
    const data = demoData(filter);
    return (
      <>
        <p className="text-sm text-muted-foreground">
          Mode demo lokal · Data contoh
        </p>
        {filter.menu === "ringkasan" ? (
          <SummaryPanel
            summary={data.summary}
            monitoring={demoMonitoring()}
            isDemo
          />
        ) : filter.menu === "pemeliharaan" ? (
          <MaintenancePanel initial={getDemoMaintenance()} />
        ) : (
          <>
            <AdminFilters key={pageLink(filter, 1)} filter={filter} />
            {filter.menu === "pengguna" ? (
              <UsersPanel users={data.users} />
            ) : (
              <FeedbackPanel reports={data.reports} />
            )}
          </>
        )}
      </>
    );
  }

  const session = await getAdminSession();
  if (!session) redirect("/");

  const offset = (filter.halaman - 1) * PAGE_SIZE;
  if (filter.menu === "ringkasan") {
    const [summaryResult, monitoringResult] = await Promise.all([
      session.client.rpc("ringkasan_admin"),
      session.client.rpc("monitoring_admin"),
    ]);
    const parsed = adminSummarySchema.safeParse(summaryResult.data);
    if (summaryResult.error || !parsed.success) {
      console.error("Gagal memuat ringkasan admin", summaryResult.error?.code);
      return <AdminErrorAlert />;
    }
    const parsedMonitoring = adminMonitoringSchema.safeParse(
      monitoringResult.data
    );
    return (
      <SummaryPanel
        summary={parsed.data}
        monitoring={parsedMonitoring.success ? parsedMonitoring.data : null}
        token={session.token}
      />
    );
  }

  if (filter.menu === "pemeliharaan") {
    const { data } = await session.client.rpc("status_maintenance");
    const parsed = adminMaintenanceSchema.safeParse(data);
    return (
      <MaintenancePanel
        initial={parsed.success ? parsed.data : FALLBACK_MAINTENANCE}
      />
    );
  }

  if (filter.menu === "pengguna") {
    const { data, error } = await session.client.rpc("pengguna_admin", {
      p_cari: filter.cari,
      p_offset: offset,
    });
    const parsed = adminUsersSchema.safeParse(data);
    if (error || !parsed.success) {
      console.error("Gagal memuat daftar pengguna admin", error?.code);
      return <AdminErrorAlert />;
    }
    return (
      <>
        <AdminFilters key={pageLink(filter, 1)} filter={filter} />
        <UsersPanel users={parsed.data.slice(0, PAGE_SIZE)} />
        <PaginationNav
          filter={filter}
          hasNext={parsed.data.length > PAGE_SIZE}
        />
      </>
    );
  }

  const { data, error } = await session.client.rpc("umpan_balik_admin", {
    p_jenis: filter.jenis || null,
    p_tanggal: filter.tanggal || null,
    p_offset: offset,
  });
  const parsed = adminFeedbacksSchema.safeParse(data);
  if (error || !parsed.success) {
    console.error("Gagal memuat laporan admin", error?.code);
    return <AdminErrorAlert />;
  }
  return (
    <>
      <AdminFilters key={pageLink(filter, 1)} filter={filter} />
      <FeedbackPanel reports={parsed.data.slice(0, PAGE_SIZE)} />
      <PaginationNav
        filter={filter}
        hasNext={parsed.data.length > PAGE_SIZE}
      />
    </>
  );
}
