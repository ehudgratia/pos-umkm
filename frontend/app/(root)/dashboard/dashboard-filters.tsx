"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Dropdown } from "@/components/ui/dropdown";
import { Label } from "@/components/ui/form";
import type { Category, Product } from "@/types/models";

function dashboardHref(categoryId: string, productId: string): string {
  const params = new URLSearchParams();
  if (categoryId) params.set("category_id", categoryId);
  if (productId) params.set("product_id", productId);
  const query = params.toString();
  return query ? `/dashboard?${query}` : "/dashboard";
}

export function DashboardFilters({
  categories,
  products,
  categoryId,
  productId,
}: {
  categories: Pick<Category, "id" | "name">[];
  products: Pick<Product, "id" | "name">[];
  categoryId?: number;
  productId?: number;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [selectedCategory, setSelectedCategory] = useState(categoryId ? String(categoryId) : "");
  const [selectedProduct, setSelectedProduct] = useState(productId ? String(productId) : "");

  useEffect(() => {
    setSelectedCategory(categoryId ? String(categoryId) : "");
    setSelectedProduct(productId ? String(productId) : "");
  }, [categoryId, productId]);

  function applyFilters(nextCategory: string, nextProduct: string) {
    startTransition(() => router.push(dashboardHref(nextCategory, nextProduct)));
  }

  return (
    <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto] lg:items-start">
      <div>
        <Label id="dashboard-category-label" htmlFor="dashboard-category">
          Kategori
        </Label>
        <Dropdown
          id="dashboard-category"
          value={selectedCategory}
          labelledBy="dashboard-category-label"
          options={[
            { value: "", label: "Semua kategori" },
            ...categories.map((category) => ({ value: String(category.id), label: category.name })),
          ]}
          disabled={pending}
          onValueChange={(value) => {
            setSelectedCategory(value);
            setSelectedProduct(""); // produk lama bisa beda kategori
            applyFilters(value, "");
          }}
        />
      </div>
      <div>
        <Label id="dashboard-product-label" htmlFor="dashboard-product">
          Produk
        </Label>
        <Dropdown
          id="dashboard-product"
          value={selectedProduct}
          labelledBy="dashboard-product-label"
          options={[
            { value: "", label: "Semua produk" },
            ...products.map((product) => ({ value: String(product.id), label: product.name })),
          ]}
          disabled={pending}
          onValueChange={(value) => {
            setSelectedProduct(value);
            applyFilters(selectedCategory, value);
          }}
        />
      </div>
      {selectedCategory || selectedProduct ? (
        <Button
          type="button"
          variant="outline"
          className="lg:mt-6"
          disabled={pending}
          onClick={() => {
            setSelectedCategory("");
            setSelectedProduct("");
            applyFilters("", "");
          }}
        >
          Hapus filter
        </Button>
      ) : null}
      {pending ? <p role="status" className="text-sm text-muted">Memperbarui dashboard...</p> : null}
    </div>
  );
}