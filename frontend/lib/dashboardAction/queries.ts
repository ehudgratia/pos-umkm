import "server-only";
import { safeFetchWithToken } from "@/lib/fetchUtils";
import type { DashboardStats } from "@/types/models";

export async function getDashboardStats(params?: {
  businessId?: number;
  categoryId?: number;
  productId?: number;
}): Promise<DashboardStats> {
  const { data } = await safeFetchWithToken<DashboardStats>("/user/auth/dashboard", {
    business_id: params?.businessId,
    category_id: params?.categoryId,
    product_id: params?.productId,
  });
  return data;
}