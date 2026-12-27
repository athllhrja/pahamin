import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Users,
  Wrench,
} from "lucide-react";
import { AdminContent } from "@/components/admin/AdminContent";
import { AdminLoginForm } from "@/components/admin/AdminLogo";
import { AdminPanelSkeleton } from "@/components/admin/AdminSkeletons";
import { AddUser } from "@/components/admin/UserActions";
import { Button } from "@/components/ui/button";
import { hasDemoSession } from "@/lib/admin/demo";
import { adminFilterSchema } from "@/lib/schemas/admin";
import { getAdminSession } from "@/lib/supabase/admin";
import { cn } from "@/lib/utils";
import { logoutAdmin } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin" };

const MENUS = {
  ringkasan: { label: "Ringkasan", icon: LayoutDashboard },
  "umpan-balik": { label: "Umpan Balik", icon: MessageSquare },
  pengguna: { label: "Pengguna", icon: Users },
  pemeliharaan: { label: "Pemeliharaan", icon: Wrench },
};

interface AdminPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const isAuthenticated =
    (await hasDemoSession()) || Boolean(await getAdminSession());

  if (!isAuthenticated) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#f8fafc] px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-[#e2e8f0] bg-white p-8 shadow-[0_8px_30px_rgba(15,23,42,0.06)]">
          <div className="mb-6 flex flex-col items-center gap-3 text-center">
            <Image
              src="/logo_pahamin.png"
              width={44}
              height={44}
              alt="PahaMIn Logo"
              className="rounded-xl"
            />
            <h1 className="text-2xl font-bold tracking-tight text-[#111827]">
              Masuk sebagai Admin
            </h1>
            <p className="text-sm text-[#6b7280]">
              Masukkan password admin untuk membuka dashboard pemeliharaan.
            </p>
          </div>
          <AdminLoginForm />
          <div className="mt-5 text-center">
            <Link
              href="/"
              className="text-xs font-medium text-[#6b7280] transition hover:text-[#2563eb]"
            >
              Kembali ke beranda
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const filter = adminFilterSchema.parse(await searchParams);
  return (
    <div className="min-h-screen bg-[#f3f4f6] dark:bg-background">
      <header className="border-b bg-card">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
          <Image
            src="/logo_pahamin.png"
            width={36}
            height={36}
            alt=""
            className="rounded-xl"
          />
          <span className="mr-auto text-lg font-bold text-[#2563eb]">
            PahaMIn Admin
          </span>
          <form action={logoutAdmin}>
            <Button type="submit" variant="ghost" className="cursor-pointer">
              <LogOut className="h-4 w-4" />
              Keluar
            </Button>
          </form>
        </div>
      </header>
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 md:flex-row">
        <nav
          aria-label="Menu admin"
          className="ui-enter flex flex-wrap gap-1 md:w-52 md:shrink-0 md:flex-col"
        >
          {Object.entries(MENUS).map(([menu, { label, icon: Icon }]) => (
            <Link
              key={menu}
              href={menu === "ringkasan" ? "/admin" : `/admin?menu=${menu}`}
              aria-current={filter.menu === menu ? "page" : undefined}
              className={cn(
                "flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold transition-all duration-200 focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:outline-none",
                filter.menu === menu
                  ? "bg-[#eff6ff] text-[#2563eb] shadow-xs dark:bg-accent dark:text-foreground"
                  : "text-muted-foreground hover:translate-x-0.5 hover:bg-card hover:text-foreground"
              )}
            >
              <Icon className="size-4" />
              {label}
            </Link>
          ))}
        </nav>
        <main className="flex min-w-0 flex-1 flex-col gap-5">
          <div className="ui-enter flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-2xl font-bold tracking-tight">
              {MENUS[filter.menu].label}
            </h1>
            {filter.menu === "pengguna" && <AddUser />}
          </div>
          <Suspense
            key={`${filter.menu}-${filter.halaman}-${filter.cari}-${filter.jenis}-${filter.tanggal}`}
            fallback={<AdminPanelSkeleton menu={filter.menu} />}
          >
            <AdminContent filter={filter} />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
