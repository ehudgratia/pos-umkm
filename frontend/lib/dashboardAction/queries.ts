import "server-only";
import { safeFetchWithToken } from "@/lib/fetchUtils";
import type { Paged } from "@/types/api";
import type { DashboardStats } from "@/types/models";

export async function getDashboardStats(): Promise<DashboardStats> {
  const { data } = await safeFetchWithToken<DashboardStats>("/user/auth/dashboard");
  return data;
}