import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ErrorState, PageHeader } from "@/components/ui/states";
import { getCategories } from "@/lib/categoryAction/queries";
import { settle } from "@/lib/fetchUtils";
import { getProduct } from "@/lib/productAction/queries";
import { ProductForm } from "../product-form";

export const metadata: Metadata = { title: "Ubah produk" };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1) notFound();

  const product = await getProduct(id);
  const cats = await settle(getCategories({ businessId: product.business_id, limit: 100 }));
  if (cats.error !== null) return <ErrorState message={cats.error} />;

  return (
    <>
      <PageHeader title="Ubah produk" description={product.name} />
      <ProductForm product={product} categories={cats.data.items} />
    </>
  );
}
