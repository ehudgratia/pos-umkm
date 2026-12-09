"use server";

import { revalidatePath } from "next/cache";
import { actionFetchWithToken } from "@/lib/fetchUtils";
import type { FormState } from "@/types/api";
import type { User } from "@/types/models";

export async function updateMeAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const name = String(formData.get("name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const values = { name, phone };
  if (!name) return { status: "error", message: "Nama wajib diisi", values };

  const res = await actionFetchWithToken<User>("/user/auth/me", "PUT", { name, phone: phone || null });
  if (!res.ok) return { status: "error", message: res.message, values };

  revalidatePath("/", "layout");
  return { status: "success", message: "Profil diperbarui", values };
}
