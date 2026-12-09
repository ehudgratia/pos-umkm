import { Skeleton } from "@/components/ui/states";

export default function Loading() {
  return (
    <div role="status" aria-label="Memuat produk" className="space-y-3">
      <Skeleton className="h-12 w-48" />
      <Skeleton className="h-16" />
      <Skeleton className="h-72" />
    </div>
  );
}
