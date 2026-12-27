import { Skeleton } from "@/components/ui/skeleton";

export default function RiwayatAktivitasLoading() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-5 p-6">
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-36 w-full rounded-2xl" />
      <Skeleton className="h-72 w-full rounded-2xl" />
    </div>
  );
}
