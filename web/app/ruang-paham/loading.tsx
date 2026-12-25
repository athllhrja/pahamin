import { Skeleton } from "@/components/ui/skeleton";

export default function RuangPahamLoading() {
  return (
    <div className="flex h-dvh w-full overflow-hidden bg-[#f8fafc] dark:bg-background">
      <aside className="hidden w-[260px] shrink-0 flex-col border-r border-[#e5e7eb] bg-white p-4 md:flex dark:border-border dark:bg-card">
        <div className="flex items-center gap-3 pb-4">
          <Skeleton className="h-9 w-9 rounded-xl" />
          <Skeleton className="h-6 w-28 rounded-lg" />
        </div>
        <div className="mt-4 flex flex-col gap-2.5">
          <Skeleton className="h-9 w-full rounded-lg" />
          <Skeleton className="h-9 w-full rounded-lg" />
          <Skeleton className="h-9 w-full rounded-lg" />
        </div>
        <div className="mt-6 flex flex-col gap-2">
          <Skeleton className="h-4 w-24 rounded" />
          <Skeleton className="h-8 w-full rounded-lg" />
          <Skeleton className="h-8 w-full rounded-lg" />
          <Skeleton className="h-8 w-full rounded-lg" />
        </div>
      </aside>

      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex h-16 items-center justify-between border-b border-[#e5e7eb]/70 bg-white px-6 dark:border-border dark:bg-card">
          <Skeleton className="h-6 w-24 rounded-lg md:hidden" />
          <div className="ml-auto flex items-center gap-3">
            <Skeleton className="h-9 w-9 rounded-full" />
            <Skeleton className="h-9 w-9 rounded-full" />
          </div>
        </header>

        <main className="flex flex-1 flex-col items-center justify-center gap-6 px-6">
          <Skeleton className="h-11 w-80 max-w-full rounded-xl" />
          <Skeleton className="h-5 w-64 max-w-full rounded-lg" />
          <Skeleton className="h-16 w-full max-w-2xl rounded-[22px]" />
        </main>
      </div>
    </div>
  );
}
