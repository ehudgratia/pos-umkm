import "server-only";
import { redirect } from "next/navigation";
import { getAuthContext } from "@/lib/authorizationAction/getAuthContext";
import type { ActionResult, ApiEnvelope } from "@/types/api";

const API_URL = process.env.API_URL ?? "";

export class FetchError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "FetchError";
    this.status = status;
  }
}

type Query = Record<string, string | number | boolean | undefined | null>;

export function buildPath(path: string, query?: Query): string {
  const sp = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value === undefined || value === null || value === "") continue;
    sp.set(key, String(value));
  }
  const qs = sp.toString();
  return qs ? `${path}?${qs}` : path;
}

async function call<T>(
  path: string,
  init: { method: string; body?: unknown },
  token?: string,
): Promise<{ status: number; body: ApiEnvelope<T> | null }> {
  if (!API_URL) throw new FetchError("API_URL belum diatur di environment server", 500);
  try {
    const res = await fetch(`${API_URL}${path}`, {
      method: init.method,
      cache: "no-store",
      headers: {
        Accept: "application/json",
        ...(init.body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
    });
    let body: ApiEnvelope<T> | null = null;
    try {
      body = (await res.json()) as ApiEnvelope<T>;
    } catch {
      body = null;
    }
    return { status: res.status, body };
  } catch {
    throw new FetchError("Tidak dapat terhubung ke server", 503);
  }
}

async function requireToken(): Promise<string> {
  const { token } = await getAuthContext();
  if (!token) redirect("/login");
  return token;
}

/** Baca data (GET) dari Server Component. Melempar FetchError bila gagal. */
export async function safeFetchWithToken<T>(
  path: string,
  query?: Query,
): Promise<{ data: T; total: number }> {
  const token = await requireToken();
  const { status, body } = await call<T>(buildPath(path, query), { method: "GET" }, token);
  if (status === 401) redirect("/login?expired=1");
  if (status < 200 || status >= 300 || !body?.status) {
    throw new FetchError(body?.message ?? "Terjadi kesalahan pada server", status);
  }
  return { data: body.data as T, total: body.total ?? 0 };
}

/** Ubah data dari Server Action. Tidak melempar, mengembalikan ActionResult. */
export async function actionFetchWithToken<T = undefined>(
  path: string,
  method: "POST" | "PUT" | "DELETE",
  body?: unknown,
): Promise<ActionResult<T>> {
  const token = await requireToken();
  try {
    const res = await call<T>(path, { method, body }, token);
    if (res.status === 401) redirect("/login?expired=1");
    if (res.status < 200 || res.status >= 300 || !res.body?.status) {
      return { ok: false, status: res.status, message: res.body?.message ?? "Terjadi kesalahan pada server" };
    }
    return { ok: true, data: res.body.data as T, message: res.body.message };
  } catch (e) {
    if (e instanceof FetchError) return { ok: false, status: e.status, message: e.message };
    throw e;
  }
}

/** Endpoint publik (login, register) tanpa token. */
export async function publicFetch<T>(path: string, body: unknown): Promise<ActionResult<T>> {
  try {
    const res = await call<T>(path, { method: "POST", body });
    if (res.status < 200 || res.status >= 300 || !res.body?.status) {
      return { ok: false, status: res.status, message: res.body?.message ?? "Terjadi kesalahan pada server" };
    }
    return { ok: true, data: res.body.data as T };
  } catch (e) {
    if (e instanceof FetchError) return { ok: false, status: e.status, message: e.message };
    throw e;
  }
}

/** Bungkus pembacaan data agar halaman bisa menampilkan state error tanpa crash. */
export async function settle<T>(
  promise: Promise<T>,
): Promise<{ data: T; error: null } | { data: null; error: string }> {
  try {
    return { data: await promise, error: null };
  } catch (e) {
    if (e instanceof FetchError) return { data: null, error: e.message };
    throw e;
  }
}
