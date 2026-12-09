import type { OrderStatus } from "@/types/models";

export const STATUS_LABEL: Record<OrderStatus, string> = {
  completed: "Selesai",
  cancelled: "Dibatalkan",
};
