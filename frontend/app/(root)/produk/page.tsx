import type { Metadata } from "next";
import { NeedBusiness } from "@/components/shell/need-business";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Input, Label, Select } from "@/components/ui/form";
import { Table, Td, Th } from "@/components/ui/table";
import { EmptyState, ErrorState, PageHeader, Pagination } from "@/components/ui/states";
import { resolveActiveBusiness } from "@/lib/businessAction/active";
import { getCategories } from "@/lib/categoryAction/queries";
import { PAGE_SIZE } from "@/lib/constants";
import { settle } from "@/lib/fetchUtils";
import { deleteProductAction } from "@/lib/productAction/actions";
import { getProducts } from "@/lib/productAction/queries";
import { formatRupiah, toPositiveInt } from "@/lib/utils";
import type { Product } from "@/types/models";

export const metadata: Metadata = { title: "Produk" };

type SP = { name?: string; category_id?: string; is_active?: string; page?: string; saved?: string };

function priceRange(p: Product): string {
  const prices = (p.variants ?? []).map((v) => Number(v.price));
  if (prices.length === 0) return "Belum ada varian";
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return min === max ? formatRupiah(min) : `${formatRupiah(min)} sampai ${formatRupiah(max)}`;
}

export default async function ProductPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const page = toPositiveInt(sp.page);
  const name = sp.name?.trim() || undefined;
  const categoryId = sp.category_id ? toPositiveInt(sp.category_id, 0) || undefined : undefined;
  const isActive = sp.is_active === "true" ? true : sp.is_active === "false" ? false : undefined;
  const filtered = Boolean(name || categoryId || isActive !== undefined);

  const { active } = await resolveActiveBusiness();
  if (!active) return <NeedBusiness title="Produk" actionLabel="Tambah produk" />;
  const [prods, cats] = await Promise.all([
    settle(getProducts({ businessId: active.id, name, categoryId, isActive, page })),
    settle(getCategories({ businessId: active.id, limit: 100 })),
  ]);

  const categoryName = new Map((cats.data?.items ?? []).map((c) => [c.id, c.name]));
  const hrefFor = (p: number) =>
    `/produk?${new URLSearchParams({
      ...(name ? { name } : {}),
      ...(categoryId ? { category_id: String(categoryId) } : {}),
      ...(isActive !== undefined ? { is_active: String(isActive) } : {}),
      page: String(p),
    })}`;

  return (
    <>
      <PageHeader
        title="Produk"
        description={`Daftar harga dan stok ${active.name}.`}
        actions={
          <Button asChild>
            <Link href="/produk/baru">Tambah produk</Link>
          </Button>
        }
      />

      {sp.saved ? (
        <p role="status" className="mb-4 rounded-md border border-line px-3 py-2 text-sm font-medium">
          Produk tersimpan.
        </p>
      ) : null}

      <form method="get" className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_14rem_10rem_auto] lg:items-end">
        <div>
          <Label htmlFor="f-name">Cari nama produk</Label>
          <Input id="f-name" name="name" type="search" defaultValue={name} />
        </div>
        <div>
          <Label htmlFor="f-cat">Kategori</Label>
          <Select id="f-cat" name="category_id" defaultValue={categoryId ? String(categoryId) : ""}>
            <option value="">Semua kategori</option>
            {(cats.data?.items ?? []).map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="f-active">Status</Label>
          <Select id="f-active" name="is_active" defaultValue={isActive === undefined ? "" : String(isActive)}>
            <option value="">Semua</option>
            <option value="true">Aktif</option>
            <option value="false">Nonaktif</option>
          </Select>
        </div>
        <Button type="submit" variant="outline">
          Terapkan filter
        </Button>
      </form>

      {prods.error !== null ? (
        <ErrorState message={prods.error} />
      ) : prods.data.items.length === 0 ? (
        <EmptyState
          title={filtered ? "Produk tidak ditemukan" : "Belum ada produk"}
          description={
            filtered
              ? "Tidak ada produk yang cocok dengan filter ini. Ubah atau hapus filter."
              : "Tambahkan produk beserta harga dan stoknya agar bisa dijual di kasir."
          }
          action={
            filtered ? (
              <Button asChild variant="outline">
                <Link href="/produk">Hapus filter</Link>
              </Button>
            ) : (
              <Button asChild>
                <Link href="/produk/baru">Tambah produk pertama</Link>
              </Button>
            )
          }
        />
      ) : (
        <>
          <Table>
            <thead>
              <tr>
                <Th>Produk</Th>
                <Th>Kategori</Th>
                <Th>Harga</Th>
                <Th className="text-right">Stok</Th>
                <Th>Status</Th>
                <Th className="text-right">Aksi</Th>
              </tr>
            </thead>
            <tbody>
              {prods.data.items.map((p) => {
                const stock = (p.variants ?? []).reduce((sum, v) => sum + (v.stock?.qty ?? 0), 0);
                return (
                  <tr key={p.id}>
                    <Td>
                      <span className="font-medium">{p.name}</span>
                      <span className="block text-muted">{p.variants?.length ?? 0} varian</span>
                    </Td>
                    <Td>{p.category_id ? (categoryName.get(p.category_id) ?? "Kategori dihapus") : "Tanpa kategori"}</Td>
                    <Td className="tabular-nums">{priceRange(p)}</Td>
                    <Td className="text-right tabular-nums">{stock}</Td>
                    <Td>{p.is_active ? "Aktif" : "Nonaktif"}</Td>
                    <Td>
                      <div className="flex justify-end gap-2">
                        <Button asChild variant="outline" size="sm">
                          <Link href={`/produk/${p.id}`}>Ubah</Link>
                        </Button>
                        <ConfirmButton
                          triggerLabel="Hapus"
                          title={`Hapus ${p.name}?`}
                          description="Produk dan semua variannya dihapus. Riwayat pesanan lama tetap menyimpan nama dan harga saat dijual."
                          confirmLabel="Hapus produk"
                          successMessage="Produk dihapus"
                          action={deleteProductAction.bind(null, p.id)}
                        />
                      </div>
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
          <Pagination page={page} total={prods.data.total} pageSize={PAGE_SIZE} hrefFor={hrefFor} />
        </>
      )}
    </>
  );
}
