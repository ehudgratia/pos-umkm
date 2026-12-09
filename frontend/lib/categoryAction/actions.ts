"use server";

import { revalidatePath } from "next/cache";
import { actionFetchWithToken } from "@/lib/fetchUtils";
import { resolveActiveBusiness } from "@/lib/businessAction/active";
import type { ActionResult, FormState } from "@/types/api";
import type { Category } from "@/types/models";

export async function saveCategoryAction(
  id: number | null,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const name = String(formData.get("name") ?? "").trim();
  const values = { name };
  if (!name) return { status: "error", message: "Nama kategori wajib diisi", values };

  let res: ActionResult<Category>;
  if (id) {
    res = await actionFetchWithToken<Category>(`/user/auth/category/${id}`, "PUT", { name });
  } else {
    const { active } = await resolveActiveBusiness();
    if (!active) return { status: "error", message: "Buat bisnis terlebih dulu", values };
    res = await actionFetchWithToken<Category>("/user/auth/category", "POST", {
      business_id: active.id,
      name,
    });
  }
  if (!res.ok) return { status: "error", message: res.message, values };

  revalidatePath("/kategori");
  return { status: "success", message: id ? "Kategori diperbarui" : "Kategori ditambahkan" };
}

export async function deleteCategoryAction(id: number): Promise<ActionResult> {
  const res = await actionFetchWithToken(`/user/auth/category/${id}`, "DELETE");
  if (res.ok) revalidatePath("/kategori");
  return res;
}
