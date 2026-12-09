import type { Metadata } from "next";
import { ErrorState, PageHeader } from "@/components/ui/states";
import { requireActiveBusiness } from "@/lib/businessAction/active";
import { getCategories } from "@/lib/categoryAction/queries";
import { settle } from "@/lib/fetchUtils";
import { ProductForm } from "../product-form";

export const metadata: Metadata = { title: "Tambah produk" };

export default async function NewProductPage() {
  const { active } = await requireActiveBusiness();
  const cats = await settle(getCategories({ businessId: active.id, limit: 100 }));
  if (cats.error !== null) return <ErrorState message={cats.error} />;

  return (
    <>
      <PageHeader title="Tambah produk" description={`Produk baru untuk ${active.name}.`} />
      <ProductForm categories={cats.data.items} />
    </>
  );
}
