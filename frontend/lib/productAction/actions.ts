"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { actionFetchWithToken } from "@/lib/fetchUtils";
import { resolveActiveBusiness } from "@/lib/businessAction/active";
import type { ActionResult, FormState } from "@/types/api";
import type { Product } from "@/types/models";

type VariantDraft = { id?: number; name: string; price: string; qty: string; prevQty?: number };

function parseVariants(raw: string): { variants?: object[]; error?: string } {
  let drafts: VariantDraft[];
  try {
    drafts = JSON.parse(raw) as VariantDraft[];
  } catch {
    return { error: "Data varian tidak valid" };
  }
  if (!Array.isArray(drafts) || drafts.length < 1 || drafts.length > 50) {
    return { error: "Varian minimal 1 dan maksimal 50" };
  }
  const variants: object[] = [];
  for (const d of drafts) {
    const name = String(d.name ?? "").trim();
    const price = Number(d.price);
    const qty = Number(d.qty);
    if (!name) return { error: "Nama varian wajib diisi" };
    if (!Number.isFinite(price) || price < 0 || String(d.price).trim() === "") {
      return { error: `Harga varian "${name}" tidak valid` };
    }
    if (!Number.isInteger(qty) || qty < 0) return { error: `Stok varian "${name}" harus bilangan bulat 0 atau lebih` };
    variants.push({
      ...(d.id ? { id: d.id, prev_qty: d.prevQty ?? 0 } : {}),
      name,
      price: String(d.price).trim(),
      qty,
    });
  }
  return { variants };
}

export async function saveProductAction(
  id: number | null,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const imageUrl = String(formData.get("image_url") ?? "").trim();
  const categoryRaw = String(formData.get("category_id") ?? "");
  const variantsRaw = String(formData.get("variants") ?? "[]");
  const values = { name, description, image_url: imageUrl, category_id: categoryRaw, variants: variantsRaw };

  if (!name) return { status: "error", message: "Nama produk wajib diisi", values };
  const parsed = parseVariants(variantsRaw);
  if (parsed.error) return { status: "error", message: parsed.error, values };

  const common = {
    category_id: categoryRaw ? Number(categoryRaw) : null,
    name,
    description: description || null,
    image_url: imageUrl || null,
    variants: parsed.variants,
  };

  let res: ActionResult<Product>;
  if (id) {
    res = await actionFetchWithToken<Product>(`/user/auth/product/${id}`, "PUT", {
      ...common,
      is_active: formData.get("is_active") === "on",
    });
  } else {
    const { active } = await resolveActiveBusiness();
    if (!active) return { status: "error", message: "Buat bisnis terlebih dulu", values };
    res = await actionFetchWithToken<Product>("/user/auth/product", "POST", {
      ...common,
      business_id: active.id,
    });
  }
  if (!res.ok) return { status: "error", message: res.message, values };

  revalidatePath("/produk");
  revalidatePath("/kasir");
  redirect("/produk?saved=1");
}

export async function deleteProductAction(id: number): Promise<ActionResult> {
  const res = await actionFetchWithToken(`/user/auth/product/${id}`, "DELETE");
  if (res.ok) {
    revalidatePath("/produk");
    revalidatePath("/kasir");
  }
  return res;
}
