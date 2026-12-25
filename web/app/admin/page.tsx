import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LayoutDashboard, LogOut, MessageSquare, Users } from "lucide-react";
import { AdminFilters } from "@/components/admin/AdminFilters";
import { AddUser } from "@/components/admin/UserActions";
import { FeedbackPanel, SummaryPanel, UsersPanel } from "@/components/admin/AdminPanels";
import { Button } from "@/components/ui/button";
import { demoData, hasDemoSession } from "@/lib/admin/demo";
import { adminFilterSchema, type AdminFilter } from "@/lib/schemas/admin";
import { getAdminClient } from "@/lib/supabase/admin";
import { cn } from "@/lib/utils";
import { logoutAdmin } from "./actions";

export const metadata = { title: "Admin" };

const MENUS = {
  ringkasan: { label: "Ringkasan", icon: LayoutDashboard },
  "umpan-balik": { label: "Umpan Balik", icon: MessageSquare },
  pengguna: { label: "Pengguna", icon: Users },
};
const PAGE_SIZE = 20;

function pageLink(filter: AdminFilter, page: number) {
  const params = new URLSearchParams({ menu: filter.menu, halaman: String(page) });
  if (filter.cari) params.set("cari", filter.cari);
  if (filter.jenis) params.set("jenis", filter.jenis);
  if (filter.tanggal) params.set("tanggal", filter.tanggal);
  return `/admin?${params}`;
}

async function AdminContent({ filter }: { filter: AdminFilter }) {
  if (await hasDemoSession()) {
    const data = demoData(filter);
    return (
      <>
        <p className="text-sm text-muted-foreground">Mode demo lokal · Data contoh</p>
        {filter.menu === "ringkasan" ? <SummaryPanel summary={data.summary} /> : (
          <>
            <AdminFilters key={pageLink(filter, 1)} filter={filter} />
            {filter.menu === "pengguna" ? <UsersPanel users={data.users} /> : <FeedbackPanel reports={data.reports} />}
          </>
        )}
      </>
    );
  }
  const client = await getAdminClient();
  if (!client) redirect("/");
  const offset = (filter.halaman - 1) * PAGE_SIZE;
  const result = filter.menu === "ringkasan"
    ? await client.rpc("ringkasan_admin")
    : filter.menu === "pengguna"
      ? await client.rpc("pengguna_admin", { p_cari: filter.cari, p_offset: offset })
      : await client.rpc("umpan_balik_admin", {
          p_jenis: filter.jenis || null,
          p_tanggal: filter.tanggal || null,
          p_offset: offset,
        });

  if (result.error) {
    console.error("Gagal memuat data admin", result.error.code);
    return <p role="alert">Data gagal dimuat. Muat ulang halaman untuk mencoba lagi.</p>;
  }
  if (filter.menu === "ringkasan") return <SummaryPanel summary={result.data} />;

  const rows = result.data.slice(0, PAGE_SIZE);
  const hasNext = result.data.length > PAGE_SIZE;
  return (
    <>
      <AdminFilters key={pageLink(filter, 1)} filter={filter} />
      {filter.menu === "pengguna" ? <UsersPanel users={rows} /> : <FeedbackPanel reports={rows} />}
      {(filter.halaman > 1 || hasNext) && (
        <nav aria-label="Halaman" className="flex items-center gap-4 text-sm font-medium">
          {filter.halaman > 1 && <Link href={pageLink(filter, filter.halaman - 1)}>Sebelumnya</Link>}
          <span className="text-muted-foreground">Halaman {filter.halaman}</span>
          {hasNext && <Link href={pageLink(filter, filter.halaman + 1)}>Berikutnya</Link>}
        </nav>
      )}
    </>
  );
}

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  const filter = adminFilterSchema.parse(await searchParams);
  return (
    <div className="min-h-screen bg-[#f3f4f6] dark:bg-background">
      <header className="border-b bg-card">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
          <Image src="/logo_pahamin.png" width={36} height={36} alt="" className="rounded-xl" />
          <span className="mr-auto text-lg font-bold text-[#2563eb]">PahaMIn Admin</span>
          <form action={logoutAdmin}>
            <Button type="submit" variant="ghost" className="cursor-pointer"><LogOut />Keluar</Button>
          </form>
        </div>
      </header>
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 md:flex-row">
        <nav aria-label="Menu admin" className="flex flex-wrap gap-1 md:w-52 md:shrink-0 md:flex-col">
          {Object.entries(MENUS).map(([menu, { label, icon: Icon }]) => (
            <Link
              key={menu}
              href={menu === "ringkasan" ? "/admin" : `/admin?menu=${menu}`}
              aria-current={filter.menu === menu ? "page" : undefined}
              className={cn(
                "flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold",
                filter.menu === menu
                  ? "bg-[#eff6ff] text-[#2563eb] dark:bg-accent dark:text-foreground"
                  : "text-muted-foreground hover:bg-card"
              )}
            >
              <Icon className="size-4" />{label}
            </Link>
          ))}
        </nav>
        <main className="flex min-w-0 flex-1 flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-2xl font-bold tracking-tight">{MENUS[filter.menu].label}</h1>
            {filter.menu === "pengguna" && <AddUser />}
          </div>
          <AdminContent filter={filter} />
        </main>
      </div>
    </div>
  );
}
