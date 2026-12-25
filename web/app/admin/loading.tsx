import { AdminPanelSkeleton } from "@/components/admin/AdminSkeletons";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminLoading() {
  return (
    <div className="min-h-screen bg-[#f3f4f6] dark:bg-background">
      <header className="border-b bg-card">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
          <Skeleton className="h-9 w-9 rounded-xl" />
          <Skeleton className="mr-auto h-6 w-36 rounded-lg" />
          <Skeleton className="h-9 w-24 rounded-lg" />
        </div>
      </header>
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 md:flex-row">
        <div className="flex flex-wrap gap-2 md:w-52 md:shrink-0 md:flex-col">
          <Skeleton className="h-11 w-32 rounded-xl md:w-full" />
          <Skeleton className="h-11 w-32 rounded-xl md:w-full" />
          <Skeleton className="h-11 w-32 rounded-xl md:w-full" />
        </div>
        <main className="flex min-w-0 flex-1 flex-col gap-5">
          <Skeleton className="h-8 w-40 rounded-lg" />
          <AdminPanelSkeleton menu="ringkasan" />
        </main>
      </div>
    </div>
  );
}
