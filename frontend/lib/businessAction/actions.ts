"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect, RedirectType } from "next/navigation";
import { actionFetchWithToken } from "@/lib/fetchUtils";
import { BUSINESS_COOKIE } from "@/lib/constants";
import type { ActionResult, FormState } from "@/types/api";
import type { Business } from "@/types/models";

export async function setActiveBusinessAction(id: number, path?: string): Promise<void> {
  if (!Number.isInteger(id) || id < 1) return;
  (await cookies()).set(BUSINESS_COOKIE, String(id), { path: "/", sameSite: "lax", maxAge: 60 * 60 * 24 * 365 });
  revalidatePath("/", "layout");
  // buang query filter milik bisnis lama
  if (path) redirect(/^\/[a-z]*$/.test(path) ? path : "/", RedirectType.replace);
}

export async function saveBusinessAction(
  id: number | null,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const imageUrl = String(formData.get("image_url") ?? "").trim();
  const values = { name, description, image_url: imageUrl };

  if (!name) return { status: "error", message: "Nama bisnis wajib diisi", values };

  const body = { name, description: description || null, image_url: imageUrl || null };
  const res = id
    ? await actionFetchWithToken<Business>(`/user/auth/business/${id}`, "PUT", body)
    : await actionFetchWithToken<Business>("/user/auth/business", "POST", body);
  if (!res.ok) return { status: "error", message: res.message, values };

  revalidatePath("/", "layout");
  return { status: "success", message: id ? "Bisnis diperbarui" : "Bisnis dibuat" };
}

export async function deleteBusinessAction(id: number): Promise<ActionResult> {
  const res = await actionFetchWithToken(`/user/auth/business/${id}`, "DELETE");
  if (res.ok) revalidatePath("/", "layout");
  return res;
}