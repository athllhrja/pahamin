import { Skeleton } from "@/components/ui/skeleton";

export default function ChatSettingsLoading() {
  return (
    <div className="flex h-dvh w-full overflow-hidden bg-[#f8fafc]">
      <aside className="hidden w-[260px] shrink-0 flex-col border-r border-[#e5e7eb] bg-white p-4 md:flex">
        <div className="flex items-center gap-3 pb-4">
          <Skeleton className="h-9 w-9 rounded-xl" />
          <Skeleton className="h-6 w-28 rounded-lg" />
        </div>
        <div className="mt-4 flex flex-col gap-2.5">
          <Skeleton className="h-9 w-full rounded-lg" />
          <Skeleton className="h-9 w-full rounded-lg" />
          <Skeleton className="h-9 w-full rounded-lg" />
        </div>
      </aside>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <header className="flex h-16 items-center justify-between border-b border-[#e5e7eb]/70 bg-white px-6">
          <Skeleton className="h-6 w-24 rounded-lg md:hidden" />
          <div className="ml-auto flex items-center gap-3">
            <Skeleton className="h-9 w-9 rounded-full" />
            <Skeleton className="h-9 w-9 rounded-full" />
          </div>
        </header>

        <main className="flex min-h-0 flex-1 flex-col items-center overflow-y-auto px-6 py-8">
          <div className="w-full max-w-2xl rounded-[24px] bg-white p-8 shadow-xs">
            <Skeleton className="h-7 w-44 rounded-lg" />
            <Skeleton className="mt-2 h-4 w-72 rounded" />
            <div className="mt-6 flex flex-col gap-3">
              <Skeleton className="h-20 w-full rounded-2xl" />
              <Skeleton className="h-20 w-full rounded-2xl" />
              <Skeleton className="h-20 w-full rounded-2xl" />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
