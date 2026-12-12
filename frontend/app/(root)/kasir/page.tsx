import type { Metadata } from "next";
import { NeedBusiness } from "@/components/shell/need-business";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/form";
import { EmptyState, ErrorState, PageHeader } from "@/components/ui/states";
import { resolveActiveBusiness } from "@/lib/businessAction/active";
import { getCategories } from "@/lib/categoryAction/queries";
import { settle } from "@/lib/fetchUtils";
import { getProducts } from "@/lib/productAction/queries";
import { cn, toPositiveInt } from "@/lib/utils";
import { Register } from "./register";

export const metadata: Metadata = { title: "Kasir" };

const LIMIT = 100; // batas maksimum per halaman dari backend

export default async function CashierPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const sp = await searchParams;
  const q = sp.q?.trim() || undefined;
  const categoryId = sp.category ? toPositiveInt(sp.category, 0) || undefined : undefined;

  const { active } = await resolveActiveBusiness();
  if (!active) return <NeedBusiness title="Kasir" actionLabel="Tambah produk" />;
  const [prods, cats] = await Promise.all([
    settle(getProducts({ businessId: active.id, name: q, categoryId, isActive: true, limit: LIMIT })),
    settle(getCategories({ businessId: active.id, limit: LIMIT })),
  ]);

  const chipHref = (id?: number) =>
    `/kasir?${new URLSearchParams({ ...(q ? { q } : {}), ...(id ? { category: String(id) } : {}) })}`;

  // hanya varian aktif yang bisa dijual
  const products = (prods.data?.items ?? [])
    .map((p) => ({ ...p, variants: (p.variants ?? []).filter((v) => v.is_active) }))
    .filter((p) => p.variants.length > 0);
  const categoryName = new Map((cats.data?.items ?? []).map((c) => [c.id, c.name]));

  return (
    <>
      <PageHeader title="Kasir" description={`Penjualan untuk ${active.name}.`} />

      <div className="mb-4 space-y-3">
        <form method="get" className="flex items-end gap-2">
          {categoryId ? <input type="hidden" name="category" value={categoryId} /> : null}
          <div className="w-full max-w-sm">
            <Label htmlFor="q">Cari produk</Label>
            <Input id="q" name="q" type="search" defaultValue={q} />
          </div>
          <Button type="submit" variant="outline">
            Cari
          </Button>
        </form>

        {cats.data && cats.data.items.length > 0 ? (
          <nav aria-label="Filter kategori" className="flex flex-wrap gap-2">
            <Button asChild variant={categoryId ? "outline" : "primary"} size="sm">
              <Link href={chipHref()} aria-current={categoryId ? undefined : "page"}>
                Semua
              </Link>
            </Button>
            {cats.data.items.map((c) => (
              <Button key={c.id} asChild variant={categoryId === c.id ? "primary" : "outline"} size="sm">
                <Link href={chipHref(c.id)} aria-current={categoryId === c.id ? "page" : undefined}>
                  {c.name}
                </Link>
              </Button>
            ))}
          </nav>
        ) : null}
      </div>

      {prods.error !== null ? (
        <ErrorState message={prods.error} />
      ) : products.length === 0 ? (
        <EmptyState
          title={q || categoryId ? "Produk tidak ditemukan" : "Belum ada produk aktif"}
          description={
            q || categoryId
              ? "Tidak ada produk aktif yang cocok. Ubah kata kunci atau kategori."
              : "Tambahkan produk dengan harga dan stok agar bisa dijual di sini."
          }
          action={
            q || categoryId ? (
              <Button asChild variant="outline">
                <Link href="/kasir">Tampilkan semua</Link>
              </Button>
            ) : (
              <Button asChild>
                <Link href="/produk/baru">Tambah produk</Link>
              </Button>
            )
          }
        />
      ) : (
        <>
          {prods.data.total > LIMIT ? (
            <p className={cn("mb-3 text-sm text-muted")}>
              Menampilkan {LIMIT} dari {prods.data.total} produk. Gunakan pencarian untuk menemukan sisanya.
            </p>
          ) : null}
          <Register
            key={active.id}
            businessName={active.name}
            products={products.map((p) => ({
              id: p.id,
              name: p.name,
              category: p.category_id ? (categoryName.get(p.category_id) ?? null) : null,
              variants: p.variants.map((v) => ({
                id: v.id,
                name: v.name,
                price: Number(v.price),
                stock: v.stock?.qty ?? 0,
              })),
            }))}
          />
        </>
      )}
    </>
  );
}