import "server-only";
import { cookies } from "next/headers";
import { AUTH_COOKIE } from "@/lib/constants";
import { decodeJwtPayload } from "@/lib/jwt";

export type AuthContext = { token: string | null; userId: number | null; name: string | null };

export async function getAuthContext(): Promise<AuthContext> {
  const token = (await cookies()).get(AUTH_COOKIE)?.value ?? null;
  const payload = token ? decodeJwtPayload(token) : null;
  return { token, userId: payload?.user_id ?? null, name: payload?.name ?? null };
}
