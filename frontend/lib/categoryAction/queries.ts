import "server-only";
import { safeFetchWithToken } from "@/lib/fetchUtils";
import { PAGE_SIZE } from "@/lib/constants";
import type { Paged } from "@/types/api";
import type { Category } from "@/types/models";

export async function getCategories(params: {
  businessId: number;
  name?: string;
  page?: number;
  limit?: number;
}): Promise<Paged<Category>> {
  const { data, total } = await safeFetchWithToken<Category[] | null>("/user/auth/category", {
    business_id: params.businessId,
    name: params.name,
    page: params.page ?? 1,
    limit: params.limit ?? PAGE_SIZE,
  });
  return { items: data ?? [], total };
}
