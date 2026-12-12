import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ReceiptPrint } from "@/components/receipt/receipt-print";
import { Button } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Table, Td, Th } from "@/components/ui/table";
import { PageHeader } from "@/components/ui/states";
import { resolveActiveBusiness } from "@/lib/businessAction/active";
import { cancelOrderAction } from "@/lib/orderAction/actions";
import { getOrder } from "@/lib/orderAction/queries";
import { STATUS_LABEL } from "@/lib/orderStatus";
import { formatDateTime, formatRupiah } from "@/lib/utils";

export const metadata: Metadata = { title: "Rincian pesanan" };

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1) notFound();
  const order = await getOrder(id);
  const items = order.items ?? [];
  const { businesses } = await resolveActiveBusiness();
  const businessName = businesses.find((b) => b.id === order.business_id)?.name ?? "";

  return (
    <>
      <PageHeader
        title={`Pesanan #${order.id}`}
        description={`${formatDateTime(order.created_at)} · ${STATUS_LABEL[order.status]}`}
        actions={
          <>
            <Button asChild variant="outline">
              <Link href="/pesanan">Kembali ke daftar</Link>
            </Button>
            {order.status === "completed" ? <ReceiptPrint order={order} businessName={businessName} /> : null}
            {order.status === "completed" ? (
              <ConfirmButton
                triggerLabel="Batalkan pesanan"
                triggerSize="default"
                title={`Batalkan pesanan #${order.id}?`}
                description="Stok semua item dikembalikan. Pesanan hanya bisa dibatalkan satu kali dan tidak bisa diaktifkan lagi."
                confirmLabel="Ya, batalkan"
                successMessage="Pesanan dibatalkan dan stok dikembalikan"
                action={cancelOrderAction.bind(null, order.id)}
              />
            ) : null}
          </>
        }
      />

      <Table>
        <thead>
          <tr>
            <Th>Item</Th>
            <Th className="text-right">Harga</Th>
            <Th className="text-right">Jumlah</Th>
            <Th className="text-right">Subtotal</Th>
          </tr>
        </thead>
        <tbody>
          {items.map((it) => (
            <tr key={it.id}>
              <Td>
                <span className="font-medium">{it.product_name}</span>
                <span className="block text-muted">{it.variant_name}</span>
              </Td>
              <Td className="text-right tabular-nums">{formatRupiah(it.price)}</Td>
              <Td className="text-right tabular-nums">{it.qty}</Td>
              <Td className="text-right tabular-nums">{formatRupiah(Number(it.price) * it.qty)}</Td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <Td colSpan={3} className="text-right font-bold">
              Total
            </Td>
            <Td className="text-right font-display text-xl font-bold tabular-nums">{formatRupiah(order.total)}</Td>
          </tr>
        </tfoot>
      </Table>
    </>
  );
}