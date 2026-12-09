import { Skeleton } from "@/components/ui/states";

export default function Loading() {
  return (
    <div role="status" aria-label="Memuat kategori" className="space-y-3">
      <Skeleton className="h-12 w-48" />
      <Skeleton className="h-64" />
    </div>
  );
}
