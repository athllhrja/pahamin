import Link from "next/link";
import { requirePageUser } from "@/lib/supabase/page-session";
import { LogoutButton } from "@/features/auth/LogoutButton";

export default async function PrivateLayout({ children }: { children: React.ReactNode }) {
  await requirePageUser();
  return (
    <div className="min-h-screen md:grid md:grid-cols-[220px_1fr]">
      <aside className="flex flex-col gap-6 bg-card p-6">
        <Link href="/tugas" className="text-2xl font-semibold text-primary">PahaMIn</Link>
        <nav aria-label="Navigasi utama" className="flex flex-wrap gap-4 md:flex-col">
          <Link href="/ruang-paham">Ruang Paham</Link>
          <Link href="/tugas">Matriks Tugas</Link>
        </nav>
        <div className="mt-auto"><LogoutButton /></div>
      </aside>
      <main className="min-w-0 p-4 md:p-8">{children}</main>
    </div>
  );
}
