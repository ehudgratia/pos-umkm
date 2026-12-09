import { Skeleton } from "@/components/ui/states";

export default function Loading() {
  return (
    <div role="status" aria-label="Memuat rincian pesanan" className="space-y-3">
      <Skeleton className="h-12 w-64" />
      <Skeleton className="h-56" />
    </div>
  );
}
