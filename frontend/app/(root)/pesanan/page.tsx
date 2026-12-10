import type { Metadata } from "next";
import { NeedBusiness } from "@/components/shell/need-business";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Table, Td, Th } from "@/components/ui/table";
import { EmptyState, ErrorState, PageHeader, Pagination } from "@/components/ui/states";
import { resolveActiveBusiness } from "@/lib/businessAction/active";
import { PAGE_SIZE } from "@/lib/constants";
import { settle } from "@/lib/fetchUtils";
import { getOrders } from "@/lib/orderAction/queries";
import { STATUS_LABEL } from "@/lib/orderStatus";
import { cn, formatDateTime, formatRupiah, toPositiveInt } from "@/lib/utils";
import type { OrderStatus } from "@/types/models";

export const metadata: Metadata = { title: "Pesanan" };

const FILTERS: { value: OrderStatus | ""; label: string }[] = [
  { value: "", label: "Semua" },
  { value: "completed", label: "Selesai" },
  { value: "cancelled", label: "Dibatalkan" },
];

export default async function OrderPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const page = toPositiveInt(sp.page);
  const status: OrderStatus | undefined =
    sp.status === "completed" || sp.status === "cancelled" ? sp.status : undefined;

  const { active } = await resolveActiveBusiness();
  if (!active) return <NeedBusiness title="Pesanan" actionLabel="Buka kasir" />;
  const res = await settle(getOrders({ businessId: active.id, status, page }));

  // null berarti "tanpa filter status"; undefined memakai status halaman ini (untuk pagination)
  const hrefFor = (p: number, s: OrderStatus | null | undefined = status) =>
    `/pesanan?${new URLSearchParams({ ...(s ? { status: s } : {}), page: String(p) })}`;

  return (
    <>
      <PageHeader title="Pesanan" description={`Riwayat penjualan ${active.name}, terbaru di atas.`} />

      <nav aria-label="Filter status" className="mb-4 flex flex-wrap gap-2">
        {FILTERS.map((f) => {
          const current = (status ?? "") === f.value;
          return (
            <Button key={f.label} asChild variant={current ? "primary" : "outline"} size="sm">
              <Link href={hrefFor(1, f.value || null)} aria-current={current ? "page" : undefined}>
                {f.label}
              </Link>
            </Button>
          );
        })}
      </nav>

      {res.error !== null ? (
        <ErrorState message={res.error} />
      ) : res.data.items.length === 0 ? (
        <EmptyState
          title={status ? "Tidak ada pesanan dengan status ini" : "Belum ada pesanan"}
          description={
            status
              ? "Coba status lain untuk melihat pesanan yang ada."
              : "Pesanan muncul di sini setelah Anda menyelesaikan penjualan di kasir."
          }
          action={
            status ? undefined : (
              <Button asChild>
                <Link href="/kasir">Buka kasir</Link>
              </Button>
            )
          }
        />
      ) : (
        <>
          <Table>
            <thead>
              <tr>
                <Th>Nomor</Th>
                <Th>Waktu</Th>
                <Th>Status</Th>
                <Th className="text-right">Total</Th>
                <Th className="text-right">Rincian</Th>
              </tr>
            </thead>
            <tbody>
              {res.data.items.map((o) => (
                <tr key={o.id}>
                  <Td className="font-medium tabular-nums">#{o.id}</Td>
                  <Td>{formatDateTime(o.created_at)}</Td>
                  <Td>{STATUS_LABEL[o.status]}</Td>
                  <Td className={cn("text-right tabular-nums", o.status === "cancelled" && "text-muted line-through")}>
                    {formatRupiah(o.total)}
                  </Td>
                  <Td className="text-right">
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/pesanan/${o.id}`} aria-label={`Lihat rincian pesanan ${o.id}`}>
                        Lihat
                      </Link>
                    </Button>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
          <Pagination page={page} total={res.data.total} pageSize={PAGE_SIZE} hrefFor={hrefFor} />
        </>
      )}
    </>
  );
}
