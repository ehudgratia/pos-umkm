import "server-only";
import { notFound } from "next/navigation";
import { FetchError, safeFetchWithToken } from "@/lib/fetchUtils";
import { PAGE_SIZE } from "@/lib/constants";
import type { Paged } from "@/types/api";
import type { Order, OrderStatus } from "@/types/models";

export async function getOrders(params: {
  businessId: number;
  status?: OrderStatus;
  page?: number;
  limit?: number;
}): Promise<Paged<Order>> {
  const { data, total } = await safeFetchWithToken<Order[] | null>("/user/auth/order", {
    business_id: params.businessId,
    status: params.status,
    page: params.page ?? 1,
    limit: params.limit ?? PAGE_SIZE,
  });
  return { items: data ?? [], total };
}

export async function getOrder(id: number): Promise<Order> {
  try {
    const { data } = await safeFetchWithToken<Order>(`/user/auth/order/${id}`);
    return data;
  } catch (e) {
    if (e instanceof FetchError && e.status === 404) notFound();
    throw e;
  }
}
