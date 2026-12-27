import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { RefreshCw, Wrench } from "lucide-react";
import { getMaintenanceStatus } from "@/lib/admin/maintenance";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Pemeliharaan Sistem",
};

export default async function MaintenancePage() {
  const status = await getMaintenanceStatus();

  if (!status.aktif) {
    redirect("/");
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#f8fafc] px-4 py-12 text-center">
      <div className="flex w-full max-w-md flex-col items-center rounded-3xl border border-[#e2e8f0] bg-white p-8 shadow-[0_8px_30px_rgba(15,23,42,0.06)]">
        <div className="mb-6 flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-[#2563eb]">
            <Image
              src="/logo_pahamin.png"
              alt="PahaMIn Logo"
              width={40}
              height={40}
              className="h-full w-full object-contain"
            />
          </div>
          <span className="text-xl font-bold tracking-tight text-[#2563eb]">
            PahamIn
          </span>
        </div>

        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#eff6ff] text-[#2563eb]">
          <Wrench className="h-7 w-7" />
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-[#111827]">
          Sedang Dalam Pemeliharaan
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#6b7280]">
          {status.pesan}
        </p>

        <Link
          href="/maintenance"
          className="mt-6 inline-flex h-10 items-center gap-2 rounded-xl bg-[#2563eb] px-5 text-sm font-semibold text-white transition hover:bg-[#1d4ed8] focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Muat ulang</span>
        </Link>

        <Link
          href="/admin"
          className="mt-4 text-xs font-medium text-[#6b7280] transition hover:text-[#2563eb]"
        >
          Masuk sebagai admin
        </Link>
      </div>
    </main>
  );
}
