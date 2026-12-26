import { Skeleton } from "@/components/ui/skeleton";

export default function ProduktivitasLoading() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-5 p-6">
      <Skeleton className="h-8 w-52" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Skeleton className="h-28 rounded-2xl" />
        <Skeleton className="h-28 rounded-2xl" />
        <Skeleton className="h-28 rounded-2xl" />
        <Skeleton className="h-28 rounded-2xl" />
      </div>
      <Skeleton className="h-56 w-full rounded-2xl" />
    </div>
  );
}
