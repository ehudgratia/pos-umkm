import type { Metadata } from "next";
import { NeedBusiness } from "@/components/shell/need-business";
import { Button } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Input, Label } from "@/components/ui/form";
import { Table, Td, Th } from "@/components/ui/table";
import { EmptyState, ErrorState, PageHeader, Pagination } from "@/components/ui/states";
import { resolveActiveBusiness } from "@/lib/businessAction/active";
import { deleteCategoryAction } from "@/lib/categoryAction/actions";
import { getCategories } from "@/lib/categoryAction/queries";
import { PAGE_SIZE } from "@/lib/constants";
import { settle } from "@/lib/fetchUtils";
import { formatDateTime, toPositiveInt } from "@/lib/utils";
import { CategoryFormDialog } from "./category-form";

export const metadata: Metadata = { title: "Kategori" };

export default async function CategoryPage({
  searchParams,
}: {
  searchParams: Promise<{ name?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const page = toPositiveInt(sp.page);
  const name = sp.name?.trim() || undefined;
  const { active } = await resolveActiveBusiness();
  if (!active) return <NeedBusiness title="Kategori" actionLabel="Tambah kategori" />;
  const res = await settle(getCategories({ businessId: active.id, name, page }));

  const hrefFor = (p: number) => `/kategori?${new URLSearchParams({ ...(name ? { name } : {}), page: String(p) })}`;

  return (
    <>
      <PageHeader
        title="Kategori"
        description={`Pengelompokan produk untuk ${active.name}.`}
        actions={<CategoryFormDialog />}
      />

      <form method="get" className="mb-4 flex items-end gap-2">
        <div className="w-full max-w-xs">
          <Label htmlFor="name">Cari nama kategori</Label>
          <Input id="name" name="name" type="search" defaultValue={name} />
        </div>
        <Button type="submit" variant="outline">
          Cari
        </Button>
      </form>

      {res.error !== null ? (
        <ErrorState message={res.error} />
      ) : res.data.items.length === 0 ? (
        <EmptyState
          title={name ? "Kategori tidak ditemukan" : "Belum ada kategori"}
          description={
            name
              ? `Tidak ada kategori dengan nama "${name}".`
              : "Kategori membantu kasir menyaring produk. Anda bisa membuatnya nanti, produk tetap bisa dijual tanpa kategori."
          }
          action={name ? undefined : <CategoryFormDialog />}
        />
      ) : (
        <>
          <Table>
            <thead>
              <tr>
                <Th>Nama</Th>
                <Th>Dibuat</Th>
                <Th className="text-right">Aksi</Th>
              </tr>
            </thead>
            <tbody>
              {res.data.items.map((c) => (
                <tr key={c.id}>
                  <Td className="font-medium">{c.name}</Td>
                  <Td className="text-muted">{formatDateTime(c.created_at)}</Td>
                  <Td>
                    <div className="flex justify-end gap-2">
                      <CategoryFormDialog category={c} />
                      <ConfirmButton
                        triggerLabel="Hapus"
                        title={`Hapus kategori ${c.name}?`}
                        description="Produk dalam kategori ini tidak ikut terhapus, hanya dilepas dari kategori."
                        confirmLabel="Hapus kategori"
                        successMessage="Kategori dihapus"
                        action={deleteCategoryAction.bind(null, c.id)}
                      />
                    </div>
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
