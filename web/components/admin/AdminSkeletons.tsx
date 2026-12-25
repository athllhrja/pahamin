import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { AdminFilter } from "@/lib/schemas/admin";

export function LlmLimitsSkeleton() {
  return (
    <Card className="p-5 shadow-sm" aria-busy="true">
      <div className="flex items-center gap-2">
        <Skeleton className="size-5 rounded-md" />
        <Skeleton className="h-5 w-44 rounded-md" />
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {[1, 2, 3, 4].map((item) => (
          <div key={item} className="space-y-2">
            <Skeleton className="h-4 w-28 rounded" />
            <Skeleton className="h-5 w-40 rounded" />
          </div>
        ))}
      </div>
    </Card>
  );
}

export function AdminPanelSkeleton({ menu }: { menu: AdminFilter["menu"] }) {
  if (menu === "ringkasan") {
    return (
      <div className="flex flex-col gap-5" aria-busy="true">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <Card key={item} className="gap-4 p-5 shadow-sm">
              <Skeleton className="h-5 w-36 rounded" />
              <Skeleton className="h-9 w-20 rounded-md" />
            </Card>
          ))}
        </div>
        <LlmLimitsSkeleton />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5" aria-busy="true">
      <div className="flex flex-wrap items-center gap-3">
        <Skeleton className="h-10 w-64 rounded-lg" />
        <Skeleton className="h-10 w-24 rounded-lg" />
      </div>
      <div className="grid gap-4">
        {[1, 2, 3].map((item) => (
          <Card key={item} className="gap-3 p-5 shadow-sm">
            <Skeleton className="h-5 w-48 rounded" />
            <Skeleton className="h-4 w-full rounded" />
          </Card>
        ))}
      </div>
    </div>
  );
}
