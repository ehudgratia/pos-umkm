"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ReceiptPrint } from "@/components/receipt/receipt-print";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { createOrderAction } from "@/lib/orderAction/actions";
import { formatDateTime, formatRupiah } from "@/lib/utils";
import type { Order } from "@/types/models";

type PickerVariant = { id: number; name: string; price: number; stock: number };
type PickerProduct = { id: number; name: string; category: string | null; variants: PickerVariant[] };
type Line = { variantId: number; productName: string; variantName: string; price: number; qty: number; stock: number };

function CartPanel({
  lines,
  total,
  paying,
  onChange,
  onPay,
}: {
  lines: Line[];
  total: number;
  paying: boolean;
  onChange: (variantId: number, delta: number) => void;
  onPay: () => void;
}) {
  if (lines.length === 0) {
    return <p className="py-6 text-center text-sm text-muted">Keranjang kosong. Pilih produk dari daftar harga.</p>;
  }
  return (
    <div>
      <ul className="divide-y divide-dashed divide-line">
        {lines.map((l) => (
          <li key={l.variantId} className="py-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-medium">{l.productName}</p>
                <p className="text-sm text-muted">{l.variantName}</p>
              </div>
              <p className="font-medium tabular-nums">{formatRupiah(l.price * l.qty)}</p>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                aria-label={`Kurangi satu ${l.productName} ${l.variantName}`}
                onClick={() => onChange(l.variantId, -1)}
              >
                −
              </Button>
              <span className="min-w-8 text-center font-bold tabular-nums" aria-label={`Jumlah ${l.qty}`}>
                {l.qty}
              </span>
              <Button
                variant="outline"
                size="icon"
                aria-label={`Tambah satu ${l.productName} ${l.variantName}`}
                disabled={l.qty >= l.stock}
                onClick={() => onChange(l.variantId, 1)}
              >
                +
              </Button>
              <Button variant="ghost" size="sm" className="ml-auto" onClick={() => onChange(l.variantId, -l.qty)}>
                Buang
              </Button>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-3 border-t-2 border-dashed border-line pt-3">
        <div className="flex items-baseline justify-between">
          <span className="font-medium">Total</span>
          <span className="font-display text-3xl font-bold text-accent tabular-nums">{formatRupiah(total)}</span>
        </div>
        <Button className="mt-3 w-full" onClick={onPay} disabled={paying}>
          {paying ? "Menyimpan pesanan..." : "Catat pembayaran"}
        </Button>
      </div>
    </div>
  );
}

export function Register({ products, businessName }: { products: PickerProduct[]; businessName: string }) {
  const router = useRouter();
  const [lines, setLines] = useState<Line[]>([]);
  const [receipt, setReceipt] = useState<Order | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [paying, startPay] = useTransition();

  const total = lines.reduce((sum, l) => sum + l.price * l.qty, 0);
  const count = lines.reduce((sum, l) => sum + l.qty, 0);

  function add(p: PickerProduct, v: PickerVariant) {
    const existing = lines.find((l) => l.variantId === v.id);
    if (existing && existing.qty >= v.stock) {
      toast.error(`Stok ${p.name} ${v.name} hanya ${v.stock}`);
      return;
    }
    setLines((prev) =>
      existing
        ? prev.map((l) => (l.variantId === v.id ? { ...l, qty: l.qty + 1 } : l))
        : [
            ...prev,
            { variantId: v.id, productName: p.name, variantName: v.name, price: v.price, qty: 1, stock: v.stock },
          ],
    );
  }

  function change(variantId: number, delta: number) {
    setLines((prev) =>
      prev
        .map((l) => (l.variantId === variantId ? { ...l, qty: Math.min(l.qty + delta, l.stock) } : l))
        .filter((l) => l.qty > 0),
    );
  }

  function pay() {
    startPay(async () => {
      const res = await createOrderAction(lines.map((l) => ({ product_variant_id: l.variantId, qty: l.qty })));
      if (res.ok && res.data) {
        setReceipt(res.data);
        setLines([]);
        setCartOpen(false);
      } else if (!res.ok) {
        toast.error(res.message);
        router.refresh(); // sinkronkan stok bila ada perubahan dari tempat lain
      }
    });
  }

  const cart = <CartPanel lines={lines} total={total} paying={paying} onChange={change} onPay={pay} />;

  return (
    <div className="pb-24 lg:pb-0">
      <div className="lg:grid lg:grid-cols-[1fr_22rem] lg:items-start lg:gap-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          {products.map((p) => (
            <section key={p.id} className="rounded-md border border-line bg-card p-4">
              <h2 className="font-display text-xl font-bold">{p.name}</h2>
              {p.category ? <p className="text-sm text-muted">{p.category}</p> : null}
              <ul className="mt-2">
                {p.variants.map((v) => {
                  const soldOut = v.stock < 1;
                  return (
                    <li key={v.id} className="border-b border-dashed border-line py-2 last:border-b-0">
                      <div className="flex items-baseline gap-2">
                        <span className="min-w-0 break-words">{v.name}</span>
                        <span aria-hidden="true" className="min-w-4 flex-1 border-b-2 border-dotted border-line" />
                        <span className="font-medium tabular-nums">{formatRupiah(v.price)}</span>
                      </div>
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <span className="text-sm text-muted tabular-nums">{soldOut ? "Habis" : `Stok ${v.stock}`}</span>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={soldOut}
                          aria-label={`Tambah ${p.name} ${v.name} ke keranjang`}
                          onClick={() => add(p, v)}
                        >
                          Tambah
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>

        <aside
          aria-label="Keranjang"
          className="hidden rounded-md border border-line bg-card p-4 lg:sticky lg:top-6 lg:block"
        >
          <h2 className="font-display text-xl font-bold">Keranjang</h2>
          {cart}
        </aside>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-card p-3 lg:hidden">
        <Dialog open={cartOpen} onOpenChange={setCartOpen}>
          <DialogTrigger asChild>
            <Button className="w-full" disabled={count === 0}>
              {count === 0 ? "Keranjang kosong" : `Lihat keranjang (${count} item) · ${formatRupiah(total)}`}
            </Button>
          </DialogTrigger>
          <DialogContent title="Keranjang">{cart}</DialogContent>
        </Dialog>
      </div>

      <Dialog open={receipt !== null} onOpenChange={(open) => !open && setReceipt(null)}>
        <DialogContent title={receipt ? `Struk pesanan #${receipt.id}` : "Struk"} description="Pesanan tersimpan dan stok sudah berkurang.">
          {receipt ? (
            <div>
              <p className="text-sm text-muted">{formatDateTime(receipt.created_at)}</p>
              <ul className="mt-3 divide-y divide-dashed divide-line">
                {(receipt.items ?? []).map((it) => (
                  <li key={it.id} className="flex justify-between gap-3 py-2 text-sm">
                    <span>
                      {it.qty} × {it.product_name} ({it.variant_name})
                    </span>
                    <span className="tabular-nums">{formatRupiah(Number(it.price) * it.qty)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-2 flex items-baseline justify-between border-t-2 border-dashed border-line pt-3">
                <span className="font-medium">Total</span>
                <span className="font-display text-2xl font-bold tabular-nums">{formatRupiah(receipt.total)}</span>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <ReceiptPrint order={receipt} businessName={businessName} />
                <Button onClick={() => setReceipt(null)}>Transaksi berikutnya</Button>
                <Button asChild variant="outline">
                  <Link href={`/pesanan/${receipt.id}`}>Lihat di riwayat</Link>
                </Button>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}