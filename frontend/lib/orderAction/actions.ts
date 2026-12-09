"use server";

import { revalidatePath } from "next/cache";
import { actionFetchWithToken } from "@/lib/fetchUtils";
import { resolveActiveBusiness } from "@/lib/businessAction/active";
import type { ActionResult } from "@/types/api";
import type { Order } from "@/types/models";

export async function createOrderAction(
  items: { product_variant_id: number; qty: number }[],
): Promise<ActionResult<Order>> {
  const { active } = await resolveActiveBusiness();
  if (!active) return { ok: false, status: 404, message: "Buat bisnis terlebih dulu" };
  if (items.length === 0) return { ok: false, status: 422, message: "Keranjang masih kosong" };

  const res = await actionFetchWithToken<Order>("/user/auth/order", "POST", {
    business_id: active.id,
    items,
  });
  if (res.ok) {
    revalidatePath("/kasir");
    revalidatePath("/pesanan");
    revalidatePath("/produk");
  }
  return res;
}

export async function cancelOrderAction(id: number): Promise<ActionResult<Order>> {
  const res = await actionFetchWithToken<Order>(`/user/auth/order/${id}/cancel`, "POST");
  if (res.ok) {
    revalidatePath("/pesanan");
    revalidatePath(`/pesanan/${id}`);
    revalidatePath("/kasir");
    revalidatePath("/produk");
  }
  return res;
}
