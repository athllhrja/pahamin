import { Skeleton } from "@/components/ui/skeleton";

export default function MataKuliahLoading() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-5 p-6">
      <Skeleton className="h-8 w-56" />
      <Skeleton className="h-44 w-full rounded-2xl" />
      <Skeleton className="h-60 w-full rounded-2xl" />
    </div>
  );
}
