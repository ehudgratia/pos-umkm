"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { publicFetch } from "@/lib/fetchUtils";
import { AUTH_COOKIE, BUSINESS_COOKIE } from "@/lib/constants";
import { decodeJwtPayload } from "@/lib/jwt";
import type { FormState } from "@/types/api";

const PASSWORD_RULE = /^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[!@#$&*~]).{8,}$/;

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) {
    return { status: "error", message: "Email dan kata sandi wajib diisi", values: { email } };
  }

  const res = await publicFetch<{ token: string }>("/user/public/login", { email, password });
  if (!res.ok || !res.data?.token) {
    return {
      status: "error",
      message: res.ok ? "Respons login tidak valid" : res.message,
      values: { email },
    };
  }

  const exp = decodeJwtPayload(res.data.token)?.exp;
  const maxAge = exp ? Math.max(exp - Math.floor(Date.now() / 1000), 60) : 60 * 60 * 24;
  (await cookies()).set(AUTH_COOKIE, res.data.token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.COOKIE_SECURE === "true",
    path: "/",
    maxAge,
  });
  redirect("/");
}

export async function registerAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const values = { name, email, phone };

  if (!name || !email) return { status: "error", message: "Nama dan email wajib diisi", values };
  if (!PASSWORD_RULE.test(password)) {
    return {
      status: "error",
      message: "Kata sandi minimal 8 karakter, memuat huruf besar, huruf kecil, angka, dan simbol (! @ # $ & * ~)",
      values,
    };
  }

  // Nomor kosong dikirim null: kolom phone unik, string kosong akan bentrok antar akun.
  const res = await publicFetch("/user/public/register", { name, email, phone: phone || null, password });
  if (!res.ok) return { status: "error", message: res.message, values };

  redirect("/login?registered=1");
}

export async function logoutAction(): Promise<void> {
  const jar = await cookies();
  jar.delete(AUTH_COOKIE);
  jar.delete(BUSINESS_COOKIE);
  redirect("/login");
}
