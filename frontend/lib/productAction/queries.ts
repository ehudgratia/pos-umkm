import "server-only";
import { FetchError, safeFetchWithToken } from "@/lib/fetchUtils";
import { notFound } from "next/navigation";
import { PAGE_SIZE } from "@/lib/constants";
import type { Paged } from "@/types/api";
import type { Product } from "@/types/models";

export async function getProducts(params: {
  businessId: number;
  name?: string;
  categoryId?: number;
  isActive?: boolean;
  page?: number;
  limit?: number;
}): Promise<Paged<Product>> {
  const { data, total } = await safeFetchWithToken<Product[] | null>("/user/auth/product", {
    business_id: params.businessId,
    name: params.name,
    category_id: params.categoryId,
    is_active: params.isActive,
    page: params.page ?? 1,
    limit: params.limit ?? PAGE_SIZE,
  });
  return { items: data ?? [], total };
}

export async function getProduct(id: number): Promise<Product> {
  try {
    const { data } = await safeFetchWithToken<Product>(`/user/auth/product/${id}`);
    return data;
  } catch (e) {
    if (e instanceof FetchError && e.status === 404) notFound();
    throw e;
  }
}
