import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { safeFetchWithToken } from "@/lib/fetchUtils";
import { BUSINESS_COOKIE } from "@/lib/constants";
import type { Business, User } from "@/types/models";

/** Satu request ke /me per render, dipakai bersama oleh layout dan halaman. */
export const getMe = cache(async () => {
  const { data } = await safeFetchWithToken<User>("/user/auth/me");
  return { ...data, businesses: [...(data.businesses ?? [])].sort((a, b) => a.id - b.id) };
});

export async function resolveActiveBusiness() {
  const me = await getMe();
  const saved = Number((await cookies()).get(BUSINESS_COOKIE)?.value);
  const active = me.businesses.find((b) => b.id === saved) ?? me.businesses[0] ?? null;
  return { me, businesses: me.businesses as Business[], active };
}

/** Halaman yang butuh bisnis aktif: tanpa bisnis, arahkan ke halaman Bisnis. */
export async function requireActiveBusiness() {
  const ctx = await resolveActiveBusiness();
  if (!ctx.active) redirect("/bisnis");
  return { ...ctx, active: ctx.active };
}
