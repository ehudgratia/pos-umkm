"use client";

import Link from "next/link";
import { useActionState, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FormMessage, Input, Label, Select, Textarea } from "@/components/ui/form";
import { saveProductAction } from "@/lib/productAction/actions";
import { initialFormState } from "@/types/api";
import type { Category, Product } from "@/types/models";

type Row = { key: number; id?: number; name: string; price: string; qty: string; prevQty?: number };

function toRows(product?: Product): Row[] {
  if (!product?.variants?.length) return [{ key: 0, name: "", price: "", qty: "0" }];
  return product.variants.map((v, i) => ({
    key: i,
    id: v.id,
    name: v.name,
    // harga dari backend berupa string desimal, mis. "15000" atau "15000.50"
    price: String(Number(v.price)),
    qty: String(v.stock?.qty ?? 0),
    prevQty: v.stock?.qty ?? 0,
  }));
}

export function ProductForm({ product, categories }: { product?: Product; categories: Category[] }) {
  const id = product?.id ?? null;
  const [state, formAction, pending] = useActionState(saveProductAction.bind(null, id), initialFormState);
  const [rows, setRows] = useState<Row[]>(() => toRows(product));
  const nextKey = useRef(rows.length);
  const v = state.values;

  const payload = JSON.stringify(
    rows.map((r) => ({ id: r.id, name: r.name, price: r.price, qty: r.qty, prevQty: r.prevQty })),
  );

  function update(key: number, patch: Partial<Row>) {
    setRows((prev) => prev.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  }

  return (
    <form action={formAction} className="max-w-3xl space-y-5">
      <input type="hidden" name="variants" value={payload} />

      <Field label="Nama produk" htmlFor="p-name">
        <Input id="p-name" name="name" required maxLength={255} defaultValue={v?.name ?? product?.name} />
      </Field>

      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Kategori" htmlFor="p-cat">
          <Select id="p-cat" name="category_id" defaultValue={v?.category_id ?? String(product?.category_id ?? "")}>
            <option value="">Tanpa kategori</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="URL gambar (opsional)" htmlFor="p-img" hint="Diawali http:// atau https://">
          <Input
            id="p-img"
            name="image_url"
            type="url"
            maxLength={2048}
            defaultValue={v?.image_url ?? product?.image_url ?? ""}
          />
        </Field>
      </div>

      <Field label="Deskripsi (opsional)" htmlFor="p-desc">
        <Textarea id="p-desc" name="description" defaultValue={v?.description ?? product?.description ?? ""} />
      </Field>

      {product ? (
        <div className="flex items-center gap-2">
          <input
            id="p-active"
            name="is_active"
            type="checkbox"
            defaultChecked={product.is_active}
            className="size-5 accent-[var(--accent)]"
          />
          <Label htmlFor="p-active" className="mb-0">
            Produk aktif (tampil di kasir)
          </Label>
        </div>
      ) : null}

      <fieldset className="rounded-md border-2 border-dashed border-line p-4">
        <legend className="px-2 font-display text-lg font-bold">Varian, harga, dan stok</legend>
        <p className="mb-3 text-sm text-muted">
          Satu produk minimal punya satu varian, misalnya ukuran atau rasa.
          {product ? " Varian yang dihapus dari daftar ini ikut terhapus saat disimpan." : ""}
        </p>
        <ul className="space-y-4">
          {rows.map((r, i) => (
            <li key={r.key} className="grid gap-3 border-b border-dashed border-line pb-4 last:border-b-0 last:pb-0 md:grid-cols-[1fr_9rem_7rem_auto] md:items-end">
              <div>
                <Label htmlFor={`v-name-${r.key}`}>Nama varian {i + 1}</Label>
                <Input
                  id={`v-name-${r.key}`}
                  value={r.name}
                  maxLength={255}
                  required
                  onChange={(e) => update(r.key, { name: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor={`v-price-${r.key}`}>Harga (Rp)</Label>
                <Input
                  id={`v-price-${r.key}`}
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="any"
                  required
                  className="tabular-nums"
                  value={r.price}
                  onChange={(e) => update(r.key, { price: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor={`v-qty-${r.key}`}>Stok</Label>
                <Input
                  id={`v-qty-${r.key}`}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={1}
                  required
                  className="tabular-nums"
                  value={r.qty}
                  onChange={(e) => update(r.key, { qty: e.target.value })}
                />
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={rows.length === 1}
                onClick={() => setRows((prev) => prev.filter((x) => x.key !== r.key))}
              >
                Hapus varian
              </Button>
            </li>
          ))}
        </ul>
        <Button
          type="button"
          variant="outline"
          className="mt-4"
          disabled={rows.length >= 50}
          onClick={() => setRows((prev) => [...prev, { key: nextKey.current++, name: "", price: "", qty: "0" }])}
        >
          Tambah varian
        </Button>
      </fieldset>

      <FormMessage message={state.status === "error" ? state.message : ""} />

      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Menyimpan..." : product ? "Simpan perubahan" : "Simpan produk"}
        </Button>
        <Button asChild variant="outline">
          <Link href="/produk">Batal</Link>
        </Button>
      </div>
    </form>
  );
}
