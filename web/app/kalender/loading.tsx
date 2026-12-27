import { Skeleton } from "@/components/ui/skeleton";

export default function KalenderLoading() {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-5 p-6">
      <Skeleton className="h-8 w-56" />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Skeleton className="h-96 rounded-2xl lg:col-span-2" />
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    </div>
  );
}
